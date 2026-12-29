/* ddpm-neurips2020 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/OUTddpm-neurips2020.js"></script>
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

    /* ============ scene 1 — forward corruption ============ */
  step("Forward process: add a little Gaussian noise in T = 1,000 tiny steps until the image is pure noise.",
    "\u03b2 rises linearly from 1e-4 to 0.02 over T = 1,000 \u2014 each step is tiny",
    function (g) {
      var th = [], i, j;
      for (i = 0; i < 5; i++) {
        var x0 = 80 + i * 168;
        th.push(S("rect", { x: x0, y: 140, width: 128, height: 128, rx: 8, fill: "#1a222c", stroke: C.line }, g));
        var rnd = mulberry32(31 + i);
        var mix = i / 4;
        for (j = 0; j < 36; j++) {
          var r = rnd();
          var col = r < mix ? "#3d4956" : (r < mix + (1 - mix) * 0.5 ? "#2dd4a7" : "#5aa7f0");
          S("rect", { x: x0 + 8 + (j % 6) * 20, y: 148 + Math.floor(j / 6) * 19, width: 16, height: 15, rx: 2, fill: col, opacity: 0.85 }, g);
        }
        var lab = i === 0 ? "x\u2080 image" : (i === 4 ? "x\u109c pure noise" : "x\u209c");
        TX(g, x0 + 30, 292, i === 0 ? "x\u2080 image" : (i === 4 ? "pure noise" : "x\u209c"), { "font-size": 15, fill: C.sub });
        if (i < 4) S("line", { x1: x0 + 132, y1: 204, x2: x0 + 160, y2: 204, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, g);
      }
      S("rect", { x: 150, y: 320, width: 660, height: 56, rx: 10, fill: "#1a222c", stroke: C.teal }, g);
      TX(g, 180, 356, "x\u209c = \u221a\u1eb1\u209c \u00b7 x\u2080  +  \u221a(1\u2212\u1eb1\u209c) \u00b7 \u03b5      \u2014 one closed form, any t", { "font-size": 17, fill: C.ink });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "noise steps T" },
        { x: 480, c: C.blue, label: "\u03b2 end value" },
        { x: 780, c: C.purple, label: "network calls to corrupt" }
      ]);
      return { update: function (t) { ctr.set(["1,000", "0.02", "1"]); } };
    });

  /* ============ scene 2 — toy corrupt + train ============ */
  step("Training is a regression: corrupt one toy pixel, show it the noisy value, make it guess the noise it heard.",
    "toy numbers — the formula shape and the [\u22121, 1] pixel range are from the paper",
    function (g) {
      S("rect", { x: 60, y: 140, width: 240, height: 130, rx: 10, fill: "#1a222c", stroke: C.line }, g);
      TX(g, 80, 170, "one pixel (toy)", { "font-size": 15, "font-weight": 700, fill: C.sub });
      TX(g, 80, 200, "x\u2080 = 0.8", { "font-size": 16, fill: C.teal });
      TX(g, 80, 226, "\u03b5 = 0.5", { "font-size": 16, fill: C.red });
      TX(g, 80, 252, "mix 0.6 \u00b7 0.8", { "font-size": 14, fill: C.dim });
      S("line", { x1: 304, y1: 205, x2: 360, y2: 205, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, g);
      S("rect", { x: 364, y: 140, width: 220, height: 130, rx: 10, fill: "#1a222c", stroke: C.orange }, g);
      TX(g, 384, 170, "corrupt", { "font-size": 15, "font-weight": 700, fill: C.orange });
      TX(g, 384, 200, "0.6\u00b70.8 + 0.8\u00b70.5", { "font-size": 16, fill: C.ink });
      TX(g, 384, 226, "x\u209c = 0.48 + 0.4", { "font-size": 16, fill: C.ink });
      TX(g, 384, 252, "= 0.88", { "font-size": 18, "font-weight": 700, fill: C.orange });
      S("line", { x1: 588, y1: 205, x2: 640, y2: 205, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, g);
      S("rect", { x: 644, y: 140, width: 250, height: 130, rx: 10, fill: "#1a222c", stroke: C.purple }, g);
      TX(g, 664, 170, "U-Net guesses \u03b5", { "font-size": 15, "font-weight": 700, fill: C.purple });
      TX(g, 664, 200, "true \u03b5 = 0.5", { "font-size": 16, fill: C.red });
      TX(g, 664, 226, "guess = 0.45", { "font-size": 16, fill: C.sub });
      TX(g, 664, 252, "loss = (0.05)\u00b2 = 0.0025", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(g, 60, 320, "one random timestep per image \u00b7 plain MSE \u2014 no adversarial training anywhere", { "font-size": 16, fill: C.ink });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "noisy pixel (toy)" },
        { x: 480, c: C.purple, label: "guess vs 0.5 (toy)" },
        { x: 780, c: C.teal, label: "loss (toy)" }
      ]);
      return { update: function (t) { ctr.set(["0.88", "0.45", "0.0025"]); } };
    });

  /* ============ scene 3 — sampling backwards ============ */
  step("Generation: start from pure noise and run the denoiser backwards, t = 1,000 down to 1.",
    "each step: subtract the predicted noise\u2019s share, then add a little fresh noise",
    function (g) {
      var th = [], i, j;
      for (i = 0; i < 5; i++) {
        var x0 = 80 + i * 168;
        th.push(S("rect", { x: x0, y: 140, width: 128, height: 128, rx: 8, fill: "#1a222c", stroke: C.line }, g));
        var rnd = mulberry32(31 + (4 - i));
        var mix = 1 - i / 4;
        for (j = 0; j < 36; j++) {
          var r = rnd();
          var col = r < mix ? "#3d4956" : (r < mix + (1 - mix) * 0.5 ? "#2dd4a7" : "#5aa7f0");
          S("rect", { x: x0 + 8 + (j % 6) * 20, y: 148 + Math.floor(j / 6) * 19, width: 16, height: 15, rx: 2, fill: col, opacity: 0.85 }, g);
        }
        TX(g, x0 + 10, 292, i === 0 ? "t = 1000" : (i === 4 ? "t = 1 \u2192 image" : "t \u2193"), { "font-size": 14, fill: C.sub });
        if (i < 4) S("line", { x1: x0 + 132, y1: 204, x2: x0 + 160, y2: 204, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, g);
      }
      S("rect", { x: 110, y: 320, width: 740, height: 56, rx: 10, fill: "#1a222c", stroke: C.blue }, g);
      TX(g, 140, 356, "x\u209c\u208b\u2081 = (x\u209c \u2212 \u03b2\u209c/\u221a(1\u2212\u1eb1\u209c) \u00b7 \u03b5\u0302) / \u221a\u03b1\u209c  +  \u03c3\u209c \u00b7 z", { "font-size": 17, fill: C.ink });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "steps, 1000 \u2192 1" },
        { x: 480, c: C.purple, label: "fresh noise per step" },
        { x: 780, c: C.teal, label: "U-Net calls" }
      ]);
      return { update: function (t) { ctr.set(["1,000", "\u03c3\u209c\u00b7z", "1,000"]); } };
    });

  /* ============ scene 4 — training recipe ============ */
  step("The recipe is deliberately boring: one random step number, one MSE, one U-Net with attention at 16\u00d716.",
    "L_simple dropped the intractable terms of the true variational bound \u2014 and images got better",
    function (g) {
      var ts = [137, 823, 42, 661, 295, 780], i;
      for (i = 0; i < 6; i++) {
        var x = 70 + i * 92;
        S("rect", { x: x, y: 140, width: 76, height: 76, rx: 8, fill: "#1a222c", stroke: C.line }, g);
        S("rect", { x: x + 10, y: 150, width: 56, height: 40, rx: 4, fill: i % 2 ? "#2a4a41" : "#2a3f56" }, g);
        TX(g, x + 16, 210, "t = " + ts[i], { "font-size": 14, fill: C.sub });
      }
      TX(g, 640, 158, "same U-Net", { "font-size": 16, "font-weight": 700, fill: C.purple });
      TX(g, 640, 182, "group norm", { "font-size": 14, fill: C.sub });
      TX(g, 640, 202, "self-attention 16\u00d716", { "font-size": 14, fill: C.sub });
      TX(g, 640, 222, "t \u2192 sinusoidal embedding", { "font-size": 14, fill: C.sub });
      S("rect", { x: 150, y: 260, width: 660, height: 70, rx: 10, fill: "#1a222c", stroke: C.teal }, g);
      TX(g, 180, 292, "L_simple = E\u209c \u2016 \u03b5 \u2212 \u03b5\u0302_\u03b8(x\u209c, t) \u2016\u00b2", { "font-size": 19, fill: C.ink });
      TX(g, 180, 318, "the whole objective: guess the noise you added", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "random t per image" },
        { x: 480, c: C.teal, label: "loss terms" },
        { x: 780, c: C.orange, label: "GAN in training" }
      ]);
      return { update: function (t) { ctr.set(["1", "1 (MSE)", "none"]); } };
    });

  /* ============ scene 5 — results ============ */
  step("CIFAR10, unconditional: L_simple hits FID 3.17 — better than the true bound it replaced, and the paper's state-of-the-art FID on unconditional CIFAR10 (Table 1).",
    "FID lower is better \u00b7 Inception Score 9.46 \u00b7 NLL 3.72 bits/dim",
    function (g) {
      var rows = [
        ["Gated PixelCNN", 65.93, C.grey],
        ["NCSN (score-based)", 25.32, C.grey],
        ["SNGAN", 21.7, C.grey],
        ["DDPM \u00b7 true bound", 13.51, C.blue],
        ["StyleGAN2 + ADA", 3.26, C.grey],
        ["DDPM \u00b7 L_simple", 3.17, C.teal]
      ];
      var bars = [], i;
      for (i = 0; i < rows.length; i++) {
        TX(g, 40, 152 + i * 42, rows[i][0], { "font-size": 15, fill: rows[i][2] === C.grey ? C.sub : rows[i][2] });
        bars.push(S("rect", { x: 280, y: 136 + i * 42, width: 0, height: 22, rx: 4, fill: rows[i][2] }, g));
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "FID (lower better)" },
        { x: 480, c: C.blue, label: "Inception Score" },
        { x: 780, c: C.orange, label: "NLL bits/dim" }
      ]);
      var labs = [];
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < rows.length; i++) {
            var w = rows[i][1] * 8.6 * clamp(e * 7 - i, 0, 1);
            bars[i].setAttribute("width", w);
            if (!labs[i]) labs[i] = TX(g, 288, 152 + i * 42, "", { "font-size": 14, "font-weight": 700, fill: rows[i][2], opacity: 0 });
            labs[i].setAttribute("x", 288 + w);
            labs[i].textContent = rows[i][1].toFixed(2);
            labs[i].setAttribute("opacity", clamp(e * 7 - i - 0.5, 0, 1));
          }
          ctr.set(["3.17", "9.46", "3.72"]);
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
    TX(svg, 40, 54, "How DDPM turns pure noise into images", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Add noise in 1,000 steps, teach a U-Net to undo one \u2014 then sample backwards from pure noise.", { "font-size": 17, fill: C.sub });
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