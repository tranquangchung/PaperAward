/* Diffusion — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/f-diffusion.js.js"></script>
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

  function bumpD(cx, base, amp, w, n) {
    var d = "", i, x, y, s = w / 5;
    for (i = 0; i <= n; i++) {
      x = cx - w / 2 + w * i / n;
      y = base - amp * Math.exp(-Math.pow((x - cx) / s, 2));
      d += (i ? " L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
    }
    return d;
  }
  function noiseDots(g, rnd, x0, x1, base, n, spread) {
    var dots = [], i, x, y;
    for (i = 0; i < n; i++) {
      x = x0 + (x1 - x0) * rnd();
      y = base - 60 * Math.exp(-Math.pow((x - (x0 + x1) / 2) / 90, 2)) + (rnd() + rnd() + rnd() - 1.5) * spread;
      dots.push(S("circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: 2.6, fill: C.blue, opacity: 0 }, g));
    }
    return dots;
  }

  /* ============ scene 1 — the clean signal ============ */
  step("Start with one clean example — here, a smooth bump (toy 1-D signal).",
    "x₀ is the data we want the model to be able to generate: a smooth shape, no noise",
    function (g) {
      S("line", { x1: 120, y1: 300, x2: 840, y2: 300, stroke: C.line, "stroke-width": 1 }, g);
      var d = bumpD(480, 300, 150, 560, 60);
      var curve = S("path", { d: d, fill: "none", stroke: C.teal, "stroke-width": 4, "stroke-linecap": "round" }, g);
      var len = 900;
      curve.setAttribute("stroke-dasharray", len);
      curve.setAttribute("stroke-dashoffset", len);
      TX(g, 40, 150, "x₀ — one clean example", { "font-size": 18, "font-weight": 700, fill: C.teal });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "clean example" },
        { x: 480, c: C.blue, label: "noise added" },
        { x: 780, c: C.grey, label: "diffusion step" }
      ]);
      ctr.set(["1", "0", "0"]);
      return {
        update: function (t) {
          curve.setAttribute("stroke-dashoffset", len * (1 - ease(t)));
        }
      };
    });

  /* ============ scene 2 — forward: add noise ============ */
  step("Forward process: add a little Gaussian noise, over and over, until only noise is left.",
    "x_t = √ᾱ_t · x₀ + √(1−ᾱ_t) · ε   —   toy schedule: √ᾱ goes 1 → 0.71 → 0, so the signal fades while noise takes over",
    function (g) {
      var panels = [
        { x: 90, lab: "t = 0", keep: "1.00" },
        { x: 370, lab: "t = T/2", keep: "0.71" },
        { x: 650, lab: "t = T", keep: "0.00" }
      ], i;
      var curves = [], dotSets = [], rnd = mulberry32(11);
      for (i = 0; i < 3; i++) {
        var p = panels[i];
        S("rect", { x: p.x, y: 150, width: 220, height: 190, rx: 10, fill: "#151b23", stroke: C.line }, g);
        S("line", { x1: p.x + 14, y1: 300, x2: p.x + 206, y2: 300, stroke: C.line, "stroke-width": 1 }, g);
        TX(g, p.x + 110, 176, p.lab, { "font-size": 16, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
        curves.push(S("path", {
          d: bumpD(p.x + 110, 300, 120, 170, 40), fill: "none",
          stroke: C.teal, "stroke-width": 3.5, opacity: i === 0 ? 1 : 0
        }, g));
        var dots = [], j2, dx, dy;
        if (i === 1) {
          for (j2 = 0; j2 < 45; j2++) {
            dx = p.x + 20 + 180 * rnd();
            dy = 300 - 100 * Math.exp(-Math.pow((dx - (p.x + 110)) / 70, 2)) + (rnd() - 0.5) * 72;
            dots.push(S("circle", { cx: dx.toFixed(1), cy: dy.toFixed(1), r: 2.6, fill: C.blue, opacity: 0 }, g));
          }
        } else if (i === 2) {
          for (j2 = 0; j2 < 70; j2++) {
            dx = p.x + 20 + 180 * rnd();
            dy = 172 + 148 * rnd();
            dots.push(S("circle", { cx: dx.toFixed(1), cy: dy.toFixed(1), r: 2.6, fill: C.blue, opacity: 0 }, g));
          }
        }
        dotSets.push(dots);
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "signal kept at t = 0" },
        { x: 480, c: C.orange, label: "signal kept halfway" },
        { x: 780, c: C.grey, label: "signal kept at t = T" }
      ]);
      ctr.set(["1.00", "0.71", "0.00"]);
      return {
        update: function (t) {
          var e = ease(t), i2, j;
          curves[1].setAttribute("opacity", 0.5 * clamp(e * 2, 0, 1));
          curves[2].setAttribute("opacity", 0);
          for (i2 = 0; i2 < 3; i2++) {
            for (j = 0; j < dotSets[i2].length; j++) {
              dotSets[i2][j].setAttribute("opacity", 0.8 * clamp(e * 3 - i2 - j / dotSets[i2].length, 0, 1));
            }
          }
        }
      };
    });

  /* ============ scene 3 — the model guesses the noise ============ */
  step("The network's whole job: from a noisy x_t, guess which part is noise (ε̂).",
    "toy step at ᾱ = 0.25:  x_t = 0.90  ·  ε̂ = 0.55  →  x̂₀ = (0.90 − 0.866·0.55) / 0.5 = 0.847  ≈  true 0.8",
    function (g) {
      S("line", { x1: 140, y1: 320, x2: 620, y2: 320, stroke: C.line, "stroke-width": 1 }, g);
      var noisy = S("path", {
        d: bumpD(380, 320, 130, 420, 50), fill: "none", stroke: C.teal,
        "stroke-width": 3, "stroke-dasharray": "7 6", opacity: 0
      }, g);
      var dots = noiseDots(g, mulberry32(23), 180, 580, 320, 40, 90);
      var rec = S("path", {
        d: bumpD(380, 320, 112, 380, 50), fill: "none", stroke: C.purple, "stroke-width": 4, opacity: 0
      }, g);
      var eArr = S("path", {
        d: "M380 168 L380 128 M380 128 l-7 10 M380 128 l7 10", stroke: C.red, "stroke-width": 4, fill: "none", opacity: 0
      }, g);
      var eLab = TX(g, 396, 132, "ε̂ = 0.55  (guess)", { "font-size": 17, "font-weight": 700, fill: C.red, opacity: 0 });
      var nLab = TX(g, 150, 160, "x_t = 0.90  (noisy, dashed)", { "font-size": 16, fill: C.teal, opacity: 0 });
      var rLab = TX(g, 150, 372, "x̂₀ = 0.847  — recovered signal estimate (purple)", { "font-size": 16, "font-weight": 700, fill: C.purple, opacity: 0 });
      S("rect", { x: 660, y: 150, width: 250, height: 110, rx: 12, fill: "#151b23", stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 785, 190, "ε_θ( x_t , t )", { "font-size": 22, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      TX(g, 785, 222, "trained on millions of", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 785, 242, "(noisy, clean) pairs", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      S("path", { d: "M660 220 L600 250", stroke: C.orange, "stroke-width": 2.5, fill: "none" }, g);
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "x_t  (toy)" },
        { x: 480, c: C.red, label: "ε̂  guess" },
        { x: 780, c: C.purple, label: "x̂₀  recovered" }
      ]);
      ctr.set(["0.90", "0.55", "0.847"]);
      return {
        update: function (t) {
          var e = ease(t), j;
          noisy.setAttribute("opacity", clamp(e * 3, 0, 1));
          for (j = 0; j < dots.length; j++) dots[j].setAttribute("opacity", 0.7 * clamp(e * 3, 0, 1));
          nLab.setAttribute("opacity", clamp(e * 3 - 0.4, 0, 1));
          eArr.setAttribute("opacity", clamp(e * 3 - 1, 0, 1));
          eLab.setAttribute("opacity", clamp(e * 3 - 1, 0, 1));
          rec.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
          rLab.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
        }
      };
    });

  /* ============ scene 4 — sampling ============ */
  step("Generation runs it backwards: start from pure noise, denoise, repeat.",
    "each step: guess ε̂, remove that noise, move to t−1 · repeat until t = 0 (toy: 4 big steps)",
    function (g) {
      var ps = [
        { x: 70, lab: "t = T", noise: 0.95, sig: 0 },
        { x: 280, lab: "2T/3", noise: 0.7, sig: 0.3 },
        { x: 490, lab: "T/3", noise: 0.4, sig: 0.65 },
        { x: 700, lab: "t = 0", noise: 0.1, sig: 1 }
      ], i;
      var els = [], rnd = mulberry32(37);
      for (i = 0; i < 4; i++) {
        var p = ps[i], grp = [];
        grp.push(S("rect", { x: p.x, y: 150, width: 190, height: 190, rx: 10, fill: "#151b23", stroke: C.line }, g));
        grp.push(S("line", { x1: p.x + 12, y1: 300, x2: p.x + 178, y2: 300, stroke: C.line, "stroke-width": 1 }, g));
        grp.push(TX(g, p.x + 95, 176, p.lab, { "font-size": 15, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
        grp.push(S("path", {
          d: bumpD(p.x + 95, 300, 110, 150, 40), fill: "none", stroke: C.teal,
          "stroke-width": 3.5, opacity: 0
        }, g));
        var dots = [], j3, dx, dy;
        for (j3 = 0; j3 < 45; j3++) {
          dx = p.x + 16 + 158 * rnd();
          dy = 170 + 150 * rnd();
          dots.push(S("circle", { cx: dx.toFixed(1), cy: dy.toFixed(1), r: 2.6, fill: C.blue, opacity: 0 }, g));
        }
        grp.push({ dots: dots, noise: p.noise, sig: p.sig });
        els.push(grp);
        if (i < 3) {
          S("path", {
            d: "M" + (p.x + 196) + " 245 L" + (p.x + 218) + " 245 M" + (p.x + 218) + " 245 l-8 -6 M" + (p.x + 218) + " 245 l-8 6",
            stroke: C.orange, "stroke-width": 3, fill: "none"
          }, g);
        }
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "start: pure noise" },
        { x: 480, c: C.orange, label: "denoise steps" },
        { x: 780, c: C.teal, label: "end: clean sample" }
      ]);
      ctr.set(["t = T", "many", "t = 0"]);
      return {
        update: function (t) {
          var e = ease(t), i2, j, el;
          for (i2 = 0; i2 < 4; i2++) {
            var on = clamp(e * 5 - i2, 0, 1);
            el = els[i2];
            el[2].setAttribute("opacity", on);
            el[3].setAttribute("opacity", el[4].sig * on);
            for (j = 0; j < el[4].dots.length; j++) {
              el[4].dots[j].setAttribute("opacity", el[4].noise * on * 0.8);
            }
          }
        }
      };
    });

  /* ============ scene 5 — many samples ============ */
  step("Ask often enough and the samples trace out the data distribution itself.",
    "DDPM and Stable Diffusion: the same loop over pixels — modern samplers need 20–50 steps, not ~1000",
    function (g) {
      var seeds = [3, 17, 42], bases = [200, 285, 370], i;
      for (i = 0; i < 3; i++) {
        var rnd = mulberry32(seeds[i]);
        var amp = 58 + rnd() * 26, cx = 250 + (rnd() - 0.5) * 90, w = 430;
        var f = 0.045 + rnd() * 0.05, ph = rnd() * 6.28, wa = 6 + rnd() * 9, d5 = "", j5, x5, y5;
        S("line", { x1: 60, y1: bases[i], x2: 620, y2: bases[i], stroke: C.line, "stroke-width": 1 }, g);
        for (j5 = 0; j5 <= 60; j5++) {
          x5 = cx - w / 2 + w * j5 / 60;
          y5 = bases[i] - amp * Math.exp(-Math.pow((x5 - cx) / 84, 2)) + Math.sin(x5 * f + ph) * wa;
          d5 += (j5 ? " L" : "M") + x5.toFixed(1) + " " + y5.toFixed(1);
        }
        S("path", { d: d5, fill: "none", stroke: C.teal, "stroke-width": 3, opacity: 0.9 }, g);
        TX(g, 640, bases[i] - 8, "sample " + (i + 1), { "font-size": 15, "font-weight": 700, fill: C.sub });
        TX(g, 640, bases[i] + 14, "noise seed " + seeds[i], { "font-size": 13, fill: C.dim });
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "steps — original DDPM" },
        { x: 480, c: C.teal, label: "steps — modern samplers" },
        { x: 780, c: C.grey, label: "labels needed" }
      ]);
      ctr.set(["~1000", "20–50", "0"]);
      return { update: function () {} };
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
    TX(svg, 40, 54, "How diffusion models create from noise", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Add noise until nothing is left, then teach a network to undo it — that reversal is generation.", { "font-size": 17, fill: C.sub });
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