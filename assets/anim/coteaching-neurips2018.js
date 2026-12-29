/* Co-teaching (NeurIPS 2018) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/coteaching-neurips2018.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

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

  /* 16 demo samples with deterministic Pair-45% style flips */
  var DEMO = (function () {
    var r = mulberry32(45), out = [], i;
    for (i = 0; i < 16; i++) {
      var truth = i % 10, flip = r() < 0.45;
      out.push({ truth: truth, obs: flip ? (truth + 1 + Math.floor(r() * 9)) % 10 : truth, flip: flip });
    }
    return out;
  })();

  /* ============ scene 1 — 45% of the labels are wrong ============ */
  step("45% of MNIST labels are flipped. Standard training memorizes the noise, peaks early, then collapses to 56.52%.",
    "Pair-45%: 45% of training labels flipped within confusable pairs · 9-layer CNN · Adam 0.001 · 200 epochs",
    function (g) {
      TX(g, 40, 130, "one mini-batch, 16 samples — top: true label, bottom: observed label", { "font-size": 16, fill: C.dim });
      var chips = [], i;
      for (i = 0; i < 16; i++) {
        var x = 40 + i * 34;
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 146, width: 28, height: 34, rx: 5, fill: "#1a222c", stroke: C.line, "stroke-width": 1 }, grp);
        TX(grp, x + 14, 170, String(DEMO[i].truth), { "font-size": 17, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
        TX(grp, x + 14, 202, String(DEMO[i].obs), {
          "font-size": 17, "text-anchor": "middle", "font-weight": 700,
          fill: DEMO[i].flip ? C.red : C.sub
        });
        chips.push(grp);
      }
      TX(g, 40, 236, "red = observed label is wrong (flip)", { "font-size": 15, fill: C.dim });

      TX(g, 620, 130, "standard training: test accuracy", { "font-size": 16, fill: C.dim });
      S("path", { d: "M620 150 L620 300 L920 300", stroke: C.line, "stroke-width": 1, fill: "none" }, g);
      TX(g, 624, 164, "≈99% on clean labels", { "font-size": 14, fill: C.dim });
      var NPT = 48, pts = [], k;
      for (k = 0; k < NPT; k++) {
        var u = k / (NPT - 1);
        var acc = u < 0.35 ? 0.44 + 0.55 * Math.pow(u / 0.35, 0.6)
                           : lerp(0.99, 0.5652, (u - 0.35) / 0.65);
        pts.push([620 + u * 296, 300 - (acc - 0.4) * 240]);
      }
      var curve = S("path", { d: "", stroke: C.red, "stroke-width": 2.5, fill: "none" }, g);
      var endDot = S("circle", { cx: 916, cy: 300 - (0.5652 - 0.4) * 240, r: 5, fill: C.red, opacity: 0 }, g);
      var endTx = TX(g, 916, 344, "56.52% — memorized the noise", { "font-size": 16, fill: C.red, "font-weight": 700, "text-anchor": "end", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 240, c: C.red, label: "labels flipped (Pair-45%)" },
        { x: 620, c: C.orange, label: "Standard MNIST Pair-45%" },
        { x: 860, c: C.teal, label: "Co-teaching (scene 5)" }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp(t / 0.5, 0, 1)), c = ease(clamp((t - 0.35) / 0.6, 0, 1));
          for (var i = 0; i < 16; i++) chips[i].setAttribute("opacity", clamp(e * 16 - i, 0, 1));
          var d = "", shown = Math.floor(c * NPT);
          for (var k = 0; k < shown; k++) d += (k ? " L" : "M") + pts[k][0].toFixed(1) + " " + pts[k][1].toFixed(1);
          curve.setAttribute("d", d);
          endDot.setAttribute("opacity", c > 0.98 ? 1 : 0);
          endTx.setAttribute("opacity", c > 0.95 ? 1 : 0);
          var nflip = Math.round(e * DEMO.filter(function (s) { return s.flip; }).length);
          ctr.set([nflip + " / 16", c > 0.98 ? "56.52%" : "…", c > 0.98 ? "87.63%" : "…"]);
        }
      };
    });

  /* ============ scene 2 — two nets, two small-loss opinions ============ */
  step("Each net scores the same batch; by the memorization effect, clean samples lose less — so each keeps its smallest-loss samples.",
    "small-loss criterion · here 6 of 16 kept per net for the picture; in the paper R(T)|D̄| of each 128-sample batch",
    function (g) {
      var lf = [0.4, 2.9, 0.7, 3.4, 0.5, 3.1, 0.9, 2.7, 0.6, 3.6, 0.8, 2.5, 1.1, 3.0, 0.7, 3.3];
      var lg = [0.9, 3.2, 0.5, 2.6, 1.2, 3.5, 0.6, 2.9, 0.4, 3.1, 1.0, 2.4, 0.8, 3.3, 0.7, 2.8];
      TX(g, 40, 126, "per-sample loss in the mini-batch — net f (teal) vs net g (blue)", { "font-size": 16, fill: C.dim });
      var base = 300, barsF = [], barsG = [], i;
      for (i = 0; i < 16; i++) {
        barsF.push(S("rect", { x: 44 + i * 54, y: base, width: 22, height: 0, rx: 3, fill: C.teal, opacity: 0.85 }, g));
        barsG.push(S("rect", { x: 44 + i * 54, y: base, width: 22, height: 0, rx: 3, fill: C.blue, opacity: 0.85, transform: "translate(24,0)" }, g));
      }
      S("line", { x1: 40, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 44, base + 22, "sample index →", { "font-size": 14, fill: C.dim });
      function kept(l) {
        var idx = [], order = l.map(function (v, j) { return [v, j]; }).sort(function (a, b) { return a[0] - b[0]; });
        for (var j = 0; j < 6; j++) idx.push(order[j][1]);
        return idx;
      }
      var kf = kept(lf), kg = kept(lg);
      var both = kf.filter(function (j) { return kg.indexOf(j) >= 0; });
      TX(g, 40, 352, "kept by f", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      var rowF = [], rowG = [];
      for (i = 0; i < 16; i++) {
        rowF.push(S("rect", { x: 160 + i * 30, y: 338, width: 24, height: 18, rx: 4, fill: "#1a222c", stroke: C.line, "stroke-width": 1 }, g));
      }
      TX(g, 40, 388, "kept by g", { "font-size": 15, fill: C.blue, "font-weight": 700 });
      for (i = 0; i < 16; i++) {
        rowG.push(S("rect", { x: 160 + i * 30, y: 374, width: 24, height: 18, rx: 4, fill: "#1a222c", stroke: C.line, "stroke-width": 1 }, g));
      }
      TX(g, 660, 388, "both kept → safe to train on", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "kept by f (smallest loss)" },
        { x: 500, c: C.blue, label: "kept by g (smallest loss)" },
        { x: 760, c: C.orange, label: "kept by BOTH nets" }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp(t / 0.5, 0, 1)), e2 = ease(clamp((t - 0.4) / 0.6, 0, 1));
          for (var i = 0; i < 16; i++) {
            var hf = lf[i] * 46 * e, hg = lg[i] * 46 * e;
            barsF[i].setAttribute("height", hf); barsF[i].setAttribute("y", base - hf);
            barsG[i].setAttribute("height", hg); barsG[i].setAttribute("y", base - hg);
            rowF[i].setAttribute("fill", kf.indexOf(i) >= 0 && e2 > 0.3 ? C.teal : "#1a222c");
            rowG[i].setAttribute("fill", kg.indexOf(i) >= 0 && e2 > 0.55 ? C.blue : "#1a222c");
          }
          ctr.set([e2 > 0.3 ? "6 / 16" : "…", e2 > 0.55 ? "6 / 16" : "…", e2 > 0.8 ? both.length + " / 16" : "…"]);
        }
      };
    });

  /* ============ scene 3 — the cross update: zigzag ============ */
  step("The twist: each net takes its gradient step on the PARTNER's kept samples — biased selection feeds the other net, so errors zigzag and fade.",
    "one gradient step per mini-batch on the partner's selection · same architecture, different random init",
    function (g) {
      function netBox(x, label, col) {
        S("rect", { x: x, y: 150, width: 160, height: 84, rx: 12, fill: "#1a222c", stroke: col, "stroke-width": 2 }, g);
        TX(g, x + 80, 186, label, { "font-size": 20, fill: col, "text-anchor": "middle", "font-weight": 800 });
        TX(g, x + 80, 212, "selects small loss", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      netBox(110, "network f", C.teal);
      netBox(690, "network g", C.blue);
      var a1 = S("g", { opacity: 0 }, g), a2 = S("g", { opacity: 0 }, g);
      S("path", { d: "M280 176 L672 176", stroke: C.teal, "stroke-width": 2.5, fill: "none" }, a1);
      S("polygon", { points: "688,176 670,169 670,183", fill: C.teal }, a1);
      TX(g, 484, 164, "f's kept set → g trains on it", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      S("path", { d: "M680 208 L288 208", stroke: C.blue, "stroke-width": 2.5, fill: "none" }, a2);
      S("polygon", { points: "272,208 290,201 290,215", fill: C.blue }, a2);
      TX(g, 484, 232, "g's kept set → f trains on it", { "font-size": 15, fill: C.blue, "text-anchor": "middle" });

      TX(g, 60, 288, "error flow over training — attenuating zigzag (cf. Fig 1)", { "font-size": 16, fill: C.dim });
      var mid = 356, half = 8, zig = [], i;
      for (i = 0; i <= half; i++) zig.push([70 + i * 103, mid + (i % 2 === 0 ? -1 : 1) * lerp(44, 8, i / half)]);
      var zp = S("path", { d: "", stroke: C.sub, "stroke-width": 2.5, fill: "none" }, g);
      var zdots = [];
      for (i = 0; i < zig.length; i++) zdots.push(S("circle", { cx: zig[i][0], cy: zig[i][1], r: 5, fill: i % 2 === 0 ? C.red : C.blue, opacity: 0 }, g));
      var zTx = TX(g, 900, 300, "errors fade", { "font-size": 17, fill: C.teal, "font-weight": 700, "text-anchor": "end", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.ink, label: "networks trained in parallel" },
        { x: 480, c: C.ink, label: "gradient steps per mini-batch" },
        { x: 780, c: C.teal, label: "error flow pattern" }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp(t / 0.35, 0, 1));
          a1.setAttribute("opacity", e); a2.setAttribute("opacity", e);
          var d = "", shown = ease(clamp((t - 0.3) / 0.65, 0, 1)) * half;
          for (var j = 0; j <= half; j++) {
            if (j <= Math.floor(shown)) d += (j ? " L" : "M") + zig[j][0] + " " + zig[j][1].toFixed(1);
            zdots[j].setAttribute("opacity", j <= shown - 0.02 ? 1 : 0);
          }
          zp.setAttribute("d", d);
          zTx.setAttribute("opacity", shown >= half - 0.05 ? 1 : 0);
          ctr.set(["2", "2", shown >= half - 0.05 ? "zigzag" : "…"]);
        }
      };
    });

  /* ============ scene 4 — the keep rate anneals ============ */
  step("R(T) tightens over the first T_k epochs — start by keeping everything, end by keeping only the clean fraction (1 − τ) of each batch.",
    "R(T) = 1 − min{(T/T_k)·τ, τ} · Pair-45% setting: T_k = 10, τ = ε = 0.45, floor = 0.55 · τ must not be zero",
    function (g) {
      var X0 = 140, X1 = 860, Y0 = 380, Y1 = 150; /* epoch 0..20, R 0.45..1.0 */
      function xp(T) { return X0 + (T / 20) * (X1 - X0); }
      function yp(R) { return Y0 - ((R - 0.45) / 0.55) * (Y0 - Y1); }
      TX(g, 40, 128, "keep rate R(T): fraction of each 128-sample batch each net keeps", { "font-size": 16, fill: C.dim });
      var ticks = [0, 5, 10, 15, 20], i;
      for (i = 0; i < ticks.length; i++) {
        S("line", { x1: xp(ticks[i]), y1: Y0, x2: xp(ticks[i]), y2: Y0 + 6, stroke: C.dim, "stroke-width": 1 }, g);
        TX(g, xp(ticks[i]), Y0 + 26, String(ticks[i]), { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, (X0 + X1) / 2, Y0 + 50, "epoch T", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: X0, y1: Y0, x2: X1, y2: Y0, stroke: C.line, "stroke-width": 1 }, g);
      S("line", { x1: X0, y1: Y1, x2: X0, y2: Y0, stroke: C.line, "stroke-width": 1 }, g);
      S("line", { x1: X0, y1: yp(0.55), x2: X1, y2: yp(0.55), stroke: C.orange, "stroke-width": 1, "stroke-dasharray": "5 5", opacity: 0.7 }, g);
      TX(g, X1, yp(0.55) + 22, "floor 1 − τ = 0.55", { "font-size": 15, fill: C.orange, "text-anchor": "end" });
      S("line", { x1: xp(10), y1: Y1, x2: xp(10), y2: Y0, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "3 5" }, g);
      TX(g, xp(10), Y1 - 8, "T_k = 10", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var line = S("path", { d: "M" + X0 + " " + yp(1) + " L" + xp(10) + " " + yp(0.55) + " L" + X1 + " " + yp(0.55), stroke: C.teal, "stroke-width": 3, fill: "none" }, g);
      var dot = S("circle", { cx: X0, cy: yp(1), r: 6, fill: C.teal }, g);
      var rTx = TX(g, X0 + 12, yp(1) - 14, "R = 1.00", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var ctr = makeCounters(g, [
        { x: 220, c: C.ink, label: "T_k — anneal epochs" },
        { x: 620, c: C.orange, label: "τ = ε (Pair-45%)" },
        { x: 780, c: C.teal, label: "floor R = 1 − τ" }
      ]);
      return {
        update: function (t) {
          var T = t * 20, R = T <= 10 ? 1 - (T / 10) * 0.45 : 0.55;
          dot.setAttribute("cx", xp(T)); dot.setAttribute("cy", yp(R));
          rTx.setAttribute("x", xp(T) + 12); rTx.setAttribute("y", yp(R) - 14);
          rTx.textContent = "R = " + R.toFixed(2);
          ctr.set(["10", "0.45", T >= 10 ? "0.55" : "…"]);
        }
      };
    });

  /* ============ scene 5 — headline: MNIST Pair-45% (Table 4) ============ */
  step("Result: with 45% of labels flipped, Co-teaching hits 87.63% on MNIST — +6.75 over MentorNet, +31.11 over standard training.",
    "Table 4 · Co-teaching 87.63 ± 0.21% · also leads on CIFAR-10 (72.62%) and CIFAR-100 (34.81%) at Pair-45%",
    function (g) {
      TX(g, 40, 128, "MNIST · Pair-45% flips · test accuracy (%) — Table 4", { "font-size": 17, fill: C.sub });
      var data = [
        ["Standard", 56.52, C.dim], ["Decoupling", 58.03, C.dim],
        ["MentorNet", 80.88, C.orange], ["Co-teaching", 87.63, C.teal]
      ];
      var base = 420, scale = 2.8, bars = [], vals = [], i;
      for (i = 0; i < 4; i++) {
        var x = 120 + i * 200;
        bars.push(S("rect", { x: x, y: base, width: 120, height: 0, rx: 6, fill: data[i][2] }, g));
        vals.push(TX(g, x + 60, base - 12, "", { "font-size": 20, "font-weight": 800, fill: data[i][2] === C.dim ? C.sub : data[i][2], "text-anchor": "middle" }));
        TX(g, x + 60, base + 28, data[i][0], { "font-size": 16, fill: data[i][2] === C.dim ? C.sub : data[i][2], "text-anchor": "middle", "font-weight": 700 });
      }
      S("line", { x1: 60, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var delta = TX(g, 120, 178, "+31.11 pts", { "font-size": 22, fill: C.teal, "font-weight": 800, opacity: 0 });
      var delta2 = TX(g, 120, 202, "vs Standard", { "font-size": 15, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) {
            var grow = ease(clamp((t - i * 0.12) / 0.5, 0, 1));
            var h = data[i][1] * scale * grow;
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", base - h);
            vals[i].textContent = grow > 0.95 ? data[i][1].toFixed(2) : "";
            vals[i].setAttribute("y", base - h - 12);
          }
          var fin = ease(clamp((t - 0.75) / 0.25, 0, 1));
          delta.setAttribute("opacity", fin); delta2.setAttribute("opacity", fin);
        }
      };
    });

  /* ---------- player ---------- */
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
    TX(svg, 40, 54, "Co-teaching: two nets, one clean signal", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Each net trains on its partner's small-loss samples — errors zigzag instead of compounding.",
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