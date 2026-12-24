/* ppo-arxiv2017 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/OUTppo-arxiv2017.js"></script>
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

    /* ============ scene 1 — the dilemma ============ */
  step("Vanilla policy gradient is slow; naive reuse breaks the policy. TRPO fixed it expensively.",
    "the sweet spot: many gradient steps per batch without drifting off the data",
    function (g) {
      var i;
      TX(g, 60, 140, "vanilla policy gradient — slow", { "font-size": 16, "font-weight": 700, fill: C.grey });
      for (i = 0; i < 3; i++) {
        S("rect", { x: 60 + i * 150, y: 160, width: 110, height: 44, rx: 8, fill: "#1a222c", stroke: C.line }, g);
        TX(g, 115 + i * 150, 187, "fresh batch", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      }
      TX(g, 260, 236, "1 step each, then discarded", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      TX(g, 560, 140, "naive reuse — collapses", { "font-size": 16, "font-weight": 700, fill: C.red });
      S("rect", { x: 560, y: 160, width: 110, height: 44, rx: 8, fill: "#1a222c", stroke: C.line }, g);
      TX(g, 615, 187, "one batch", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      var drift = S("rect", { x: 700, y: 172, width: 0, height: 20, rx: 5, fill: C.red }, g);
      TX(g, 615, 232, "K steps → surrogate invalid", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      S("rect", { x: 260, y: 280, width: 440, height: 50, rx: 8, fill: "#1a222c", stroke: C.orange }, g);
      TX(g, 480, 300, "TRPO: KL trust region, 2nd order", { "font-size": 15, "text-anchor": "middle", fill: C.orange });
      TX(g, 480, 320, "stable — but conjugate gradients + line search", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.grey, label: "steps per fresh batch (PG)" },
        { x: 480, c: C.red, label: "reuse without trust region" },
        { x: 780, c: C.orange, label: "TRPO complexity" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          drift.setAttribute("width", 160 * clamp(e * 2 - 1, 0, 1));
          ctr.set([fmt(1), "invalid", "2nd-order"]);
        }
      };
    });

  /* ============ scene 2 — the clip ============ */
  step("The surrogate r·A grows with r until the clip caps it — extra movement earns nothing.",
    "r = π_new/π_old · A = +1 (toy) · grey = unclipped r·A, teal = min(r·A, clip(r)·A)",
    function (g) {
      var x0 = 140, xw = 700, y0 = 350;
      function px(r) { return x0 + (r - 0.5) / 1.1 * xw; }
      function py(v) { return y0 - (v + 0.5) * 120; }
      S("line", { x1: x0, y1: y0, x2: x0 + xw, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
      S("rect", { x: px(0.8), y: 110, width: px(1.2) - px(0.8), height: 240, fill: C.teal, opacity: 0.07 }, g);
      TX(g, px(1.0), 130, "band [0.8, 1.2]", { "font-size": 14, "text-anchor": "middle", fill: C.teal });
      var i, r, pts1 = [], pts2 = [];
      for (i = 0; i <= 22; i++) {
        r = 0.5 + i * 1.1 / 22;
        pts1.push(px(r) + "," + py(r));
        pts2.push(px(r) + "," + py(Math.min(r, 1.2)));
      }
      var uncl = S("polyline", { points: pts1.join(" "), fill: "none", stroke: C.grey, "stroke-width": 2 }, g);
      var clin = S("polyline", { points: pts2.join(" "), fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      var m1 = S("circle", { cx: px(1.15), cy: py(1.15), r: 6, fill: C.teal, opacity: 0 }, g);
      var m2 = S("circle", { cx: px(1.3), cy: py(1.2), r: 6, fill: C.orange, opacity: 0 }, g);
      var t1 = TX(g, px(1.15) - 10, py(1.15) + 44, "r=1.15: alive", { "font-size": 14, "text-anchor": "end", fill: C.teal, opacity: 0 });
      var t2 = TX(g, px(1.3) + 12, py(1.2) + 30, "r=1.3: capped at 1.2", { "font-size": 14, fill: C.orange, opacity: 0 });
      TX(g, x0 + xw - 60, y0 + 24, "ratio r →", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "ε = 0.2 (toy)" },
        { x: 480, c: C.orange, label: "cap = 1+ε" },
        { x: 780, c: C.blue, label: "order of updates" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          uncl.setAttribute("opacity", clamp(e * 4, 0, 1));
          clin.setAttribute("opacity", clamp(e * 4 - 1, 0, 1));
          m1.setAttribute("opacity", clamp(e * 5 - 2, 0, 1));
          t1.setAttribute("opacity", clamp(e * 5 - 2, 0, 1));
          m2.setAttribute("opacity", clamp(e * 5 - 3, 0, 1));
          t2.setAttribute("opacity", clamp(e * 5 - 3, 0, 1));
          ctr.set(["0.2", "1.2", "1st"]);
        }
      };
    });

  /* ============ scene 3 — toy numbers ============ */
  step("Toy numbers: the min is a pessimistic bound that freezes overshoot both ways.",
    "min(unclipped, clipped) picks the worse-for-training value — no credit for pushing past the band",
    function (g) {
      S("rect", { x: 60, y: 125, width: 400, height: 210, rx: 10, fill: "#1a222c", stroke: C.teal }, g);
      TX(g, 80, 155, "advantage A = +1.0 (toy)", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(g, 80, 190, "r = 1.15 → 1.15", { "font-size": 16, fill: C.ink });
      TX(g, 80, 214, "inside band: gradient is alive", { "font-size": 14, fill: C.dim });
      TX(g, 80, 250, "r = 1.30 → min(1.3, 1.2) = 1.2", { "font-size": 16, fill: C.ink });
      TX(g, 80, 274, "flat beyond 1.2: no more credit", { "font-size": 14, fill: C.dim });
      S("rect", { x: 500, y: 125, width: 400, height: 210, rx: 10, fill: "#1a222c", stroke: C.red }, g);
      TX(g, 520, 155, "advantage A = −1.0 (toy)", { "font-size": 16, "font-weight": 700, fill: C.red });
      TX(g, 520, 190, "r = 0.70 → min(−0.7, −0.8)", { "font-size": 16, fill: C.ink });
      TX(g, 520, 214, "= −0.8: clipped term wins the min", { "font-size": 14, fill: C.dim });
      TX(g, 520, 250, "lowering good actions: frozen", { "font-size": 14, fill: C.dim });
      var bar = S("rect", { x: 520, y: 270, width: 0, height: 18, rx: 5, fill: C.red }, g);
      TX(g, 60, 372, "L = min(r·A, clip(r, 1−ε, 1+ε)·A) — one line of clipping", { "font-size": 16, fill: C.orange });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "alive at r=1.15" },
        { x: 480, c: C.red, label: "frozen at r=0.70" },
        { x: 780, c: C.blue, label: "extra credit past band" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          bar.setAttribute("width", 200 * clamp(e * 3 - 1, 0, 1));
          ctr.set(["1.15", "−0.8", "0"]);
        }
      };
    });

  /* ============ scene 4 — the loop ============ */
  step("One loop: roll out, score advantages, then reuse the batch for K clipped first-order epochs.",
    "GAE advantages feed the ratio; Adam step, then θ_old resyncs for the next rollout",
    function (g) {
      var boxes = [
        ["1 · rollout θ_old", C.blue], ["2 · GAE advantage", C.blue],
        ["3 · K epochs × mini-batches", C.teal], ["4 · clip(r, 1±ε)·A", C.orange], ["5 · Adam + resync", C.teal]
      ];
      var i;
      for (i = 0; i < 5; i++) {
        var x = 60 + (i % 3) * 300, y = 140 + Math.floor(i / 3) * 130;
        S("rect", { x: x, y: y, width: 260, height: 54, rx: 8, fill: "#1a222c", stroke: boxes[i][1] }, g);
        TX(g, x + 130, y + 32, boxes[i][0], { "font-size": 16, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
      }
      S("path", { d: "M320 167 L356 167", stroke: C.sub, "stroke-width": 2, fill: "none" }, g);
      S("path", { d: "M620 167 L656 167", stroke: C.sub, "stroke-width": 2, fill: "none" }, g);
      S("path", { d: "M790 194 L790 240 L190 240 L190 266", stroke: C.teal, "stroke-width": 2, fill: "none", "stroke-dasharray": "6 5" }, g);
      TX(g, 490, 232, "reuse same batch", { "font-size": 14, "text-anchor": "middle", fill: C.teal });
      S("path", { d: "M320 297 L356 297", stroke: C.sub, "stroke-width": 2, fill: "none" }, g);
      S("path", { d: "M490 324 L490 352 L30 352 L30 167 L56 167", stroke: C.grey, "stroke-width": 2, fill: "none", "stroke-dasharray": "6 5" }, g);
      TX(g, 260, 344, "next rollout · θ_old ← θ", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "epochs per batch (K)" },
        { x: 480, c: C.orange, label: "clip ε" },
        { x: 780, c: C.blue, label: "optimizer" }
      ]);
      return { update: function (t) { ctr.set([fmt(4), "0.2", "Adam"]); } };
    });

  /* ============ scene 5 — ablation ============ */
  step("The ablation settles it: clipping scores 0.82 across 21 MuJoCo runs.",
    "avg normalized score over 7 MuJoCo tasks · no-clip −0.39, KL penalties ≤ 0.74, PPO 0.82",
    function (g) {
      var rows = [
        ["no clipping / penalty", -0.39, C.red], ["fixed KL, β=3", 0.72, C.grey],
        ["adaptive KL, d=0.01", 0.74, C.grey], ["clip ε=0.1", 0.76, C.blue], ["PPO clip ε=0.2", 0.82, C.teal]
      ];
      var bars = [], labs = [], i;
      for (i = 0; i < 5; i++) {
        TX(g, 40, 168 + i * 48, rows[i][0], { "font-size": 16, fill: C.sub });
        bars.push(S("rect", { x: 340, y: 152 + i * 48, width: 0, height: 20, rx: 4, fill: rows[i][2] }, g));
        labs.push(TX(g, 346, 167 + i * 48, rows[i][1].toFixed(2), { "font-size": 16, "font-weight": 700, fill: rows[i][2], opacity: 0 }));
      }
      TX(g, 340, 400, "average normalized score, 21 runs", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "PPO score" },
        { x: 480, c: C.grey, label: "best KL variant" },
        { x: 780, c: C.red, label: "no-clip" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 5; i++) {
            var w = (rows[i][1] + 0.5) * 340 * clamp(e * 6 - i, 0, 1);
            bars[i].setAttribute("width", Math.max(w, 0));
            labs[i].setAttribute("x", 346 + Math.max(w, 0) + 6);
            labs[i].setAttribute("opacity", clamp(e * 6 - i - 0.4, 0, 1));
          }
          ctr.set(["0.82", "0.74", "−0.39"]);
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
    TX(svg, 40, 54, "How PPO tames the policy", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Clip the probability ratio inside [1\u2212\u03b5, 1+\u03b5] and old data stays safe to reuse \u2014 TRPO stability, first-order cost.", { "font-size": 17, fill: C.sub });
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