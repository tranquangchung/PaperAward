/* Autoregressive generation — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/f-speculative-decoding.js"></script>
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



  /* ============ scene 1 — the decode loop ============ */
  step("The loop: score the next token, sample it, append it — then the new token is the input.",
    "one forward pass per token; the KV cache is what keeps that promise cheap",
    function (g) {
      TX(g, 40, 118, "Every arrow is one step; the loop runs until the end-of-sequence token appears.", { "font-size": 16 });
      var b1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 80, y: 180, width: 190, height: 46, rx: 8, fill: "#141b22", stroke: C.blue, "stroke-width": 2 }, b1);
      TX(b1, 175, 208, "prompt + tokens so far", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.blue });
      var b2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 350, y: 180, width: 190, height: 46, rx: 8, fill: "#141b22", stroke: C.purple, "stroke-width": 2 }, b2);
      TX(b2, 445, 200, "model, causal mask", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.purple });
      TX(b2, 445, 218, "KV cache inside", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim });
      var b3 = S("g", { opacity: 0 }, g);
      S("rect", { x: 620, y: 180, width: 170, height: 46, rx: 8, fill: "#141b22", stroke: C.teal, "stroke-width": 2 }, b3);
      TX(b3, 705, 208, "logits -> p(next)", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      var b4 = S("g", { opacity: 0 }, g);
      S("rect", { x: 620, y: 280, width: 170, height: 46, rx: 8, fill: "#141b22", stroke: C.orange, "stroke-width": 2 }, b4);
      TX(b4, 705, 308, "sample: temp / top-p", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.orange });
      function arrow(x1, y1, x2, y2, col, par) {
        S("line", { x1: x1, y1: y1, x2: x2 - 10, y2: y2, stroke: col, "stroke-width": 2 }, par);
        S("path", { d: "M " + (x2 - 12) + " " + (y2 - 5) + " L " + (x2 - 2) + " " + y2 + " L " + (x2 - 12) + " " + (y2 + 5) + " Z", fill: col }, par);
      }
      var a1 = S("g", { opacity: 0 }, g); arrow(270, 203, 348, 203, C.blue, a1);
      var a2 = S("g", { opacity: 0 }, g); arrow(540, 203, 618, 203, C.purple, a2);
      var a3 = S("g", { opacity: 0 }, g); arrow(705, 226, 705, 278, C.teal, a3);
      var a4 = S("g", { opacity: 0 }, g);
      S("path", { d: "M 620 303 L 175 303 L 175 232", fill: "none", stroke: C.orange, "stroke-width": 2 }, a4);
      S("path", { d: "M 170 234 L 175 224 L 180 234 Z", fill: C.orange }, a4);
      TX(a4, 395, 330, "append the new token and loop", { "font-size": 12.5, "text-anchor": "middle", fill: C.orange });
      var note = TX(g, 40, 372, "Training does the same sum in parallel with teacher forcing; inference cannot.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "forward passes per step", c: C.purple, x: 260 },
        { label: "tokens emitted per step", c: C.teal, x: 500 },
        { label: "full recomputes (with cache)", c: C.orange, x: 740 }
      ]);
      cnt.set(["1", "1", "0"]);
      return {
        update: function (t) {
          b1.setAttribute("opacity", ease(clamp(t * 3, 0, 1)).toFixed(2));
          a1.setAttribute("opacity", ease(clamp((t - 0.2) * 4, 0, 1)).toFixed(2));
          b2.setAttribute("opacity", ease(clamp((t - 0.3) * 4, 0, 1)).toFixed(2));
          a2.setAttribute("opacity", ease(clamp((t - 0.42) * 4, 0, 1)).toFixed(2));
          b3.setAttribute("opacity", ease(clamp((t - 0.52) * 4, 0, 1)).toFixed(2));
          a3.setAttribute("opacity", ease(clamp((t - 0.62) * 4, 0, 1)).toFixed(2));
          b4.setAttribute("opacity", ease(clamp((t - 0.7) * 4, 0, 1)).toFixed(2));
          a4.setAttribute("opacity", ease(clamp((t - 0.78) * 4, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.88) * 6, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 2 — temperature reshapes the same logits ============ */
  step("Toy step after 'the': cat 0.5, dog 0.3, mat 0.2. At temperature 2 the same logits flatten to .415 / .322 / .263.",
    "temperature does not change the ranking here — it changes how likely the runner-up becomes",
    function (g) {
      TX(g, 40, 118, "Teal = temperature 1 (the trained model). Orange = temperature 2 (softer).", { "font-size": 16 });
      var data = [
        { x: 140, lab: "cat", t1: 0.50, t2: 0.415 },
        { x: 360, lab: "dog", t1: 0.30, t2: 0.322 },
        { x: 580, lab: "mat", t1: 0.20, t2: 0.263 }
      ];
      var h1 = [150, 90, 60], h2 = [125, 97, 79];
      var base = 330;
      var bars = [];
      data.forEach(function (d, i) {
        var gp = S("g", { opacity: 0 }, g);
        S("rect", { x: d.x, y: base - h1[i], width: 44, height: h1[i], fill: C.teal, "fill-opacity": 0.8 }, gp);
        S("rect", { x: d.x + 52, y: base - h2[i], width: 44, height: h2[i], fill: C.orange, "fill-opacity": 0.8 }, gp);
        TX(gp, d.x + 22, base - h1[i] - 8, d.t1.toFixed(2), { "font-size": 12.5, "text-anchor": "middle", fill: C.teal });
        TX(gp, d.x + 74, base - h2[i] - 8, d.t2.toFixed(3), { "font-size": 12.5, "text-anchor": "middle", fill: C.orange });
        TX(gp, d.x + 48, base + 24, d.lab, { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
        bars.push(gp);
      });
      S("line", { x1: 120, y1: base, x2: 720, y2: base, stroke: C.line, "stroke-width": 2 }, g);
      var note = TX(g, 40, 384, "Argmax is unchanged, but dog goes from 0.30 to 0.322 and mat from 0.20 to 0.263 — diversity, not a new model.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "p(cat) at T=1", c: C.teal, x: 260 },
        { label: "p(cat) at T=2", c: C.orange, x: 500 },
        { label: "ranking kept", c: C.ink, x: 740 }
      ]);
      cnt.set(["0.50", "0.415", "yes"]);
      return {
        update: function (t) {
          bars.forEach(function (gp, i) { gp.setAttribute("opacity", ease(clamp((t * 2 - i * 0.18) * 3, 0, 1)).toFixed(2)); });
          note.setAttribute("opacity", ease(clamp((t - 0.7) * 4, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 3 — the KV cache: linear vs quadratic ============ */
  step("Step 5 of a sentence: 4 tokens cached, width 64. Cached attention touches 256 pair-scores; recomputing touches 1024.",
    "the cache turns each step's attention from quadratic in length back to linear",
    function (g) {
      TX(g, 40, 118, "Same step, two ways to pay for it: reuse the cache, or recompute every pair.", { "font-size": 16 });
      var pl = S("g", { opacity: 0 }, g);
      TX(pl, 80, 160, "with cache", { "font-size": 14, "font-weight": 700, fill: C.teal });
      for (var i = 0; i < 4; i++) S("rect", { x: 80 + i * 40, y: 175, width: 30, height: 30, rx: 5, fill: "#141b22", stroke: C.grey, "stroke-width": 2 }, pl);
      S("rect", { x: 80 + 4 * 40, y: 175, width: 30, height: 30, rx: 5, fill: "#141b22", stroke: C.teal, "stroke-width": 3 }, pl);
      TX(pl, 80, 240, "the new token (teal) attends to", { "font-size": 13, fill: C.sub });
      TX(pl, 80, 262, "4 cached vectors + itself:", { "font-size": 13, fill: C.sub });
      TX(pl, 80, 292, "4 x 64 = 256 pair-scores", { "font-size": 17, "font-weight": 800, fill: C.teal });
      var pr = S("g", { opacity: 0 }, g);
      TX(pr, 520, 160, "without cache", { "font-size": 14, "font-weight": 700, fill: C.red });
      for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) S("circle", { cx: 530 + c * 26, cy: 185 + r * 26, r: 8, fill: "none", stroke: C.red, "stroke-width": 1.5, "stroke-opacity": 0.7 }, pr);
      TX(pr, 520, 300, "every token re-attends to", { "font-size": 13, fill: C.sub });
      TX(pr, 520, 322, "every other token:", { "font-size": 13, fill: C.sub });
      TX(pr, 520, 352, "4 x 4 x 64 = 1024", { "font-size": 17, "font-weight": 800, fill: C.red });
      var mid = S("g", { opacity: 0 }, g);
      S("line", { x1: 320, y1: 220, x2: 470, y2: 220, stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "6 5" }, mid);
      TX(mid, 395, 205, "same step", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      var note = TX(g, 40, 388, "As the sentence grows the gap widens: linear in length with cache, quadratic without.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "pair-scores with cache", c: C.teal, x: 260 },
        { label: "pair-scores without", c: C.red, x: 500 },
        { label: "cached tokens at this step", c: C.grey, x: 740 }
      ]);
      cnt.set(["256", "1024", "4"]);
      return {
        update: function (t) {
          pl.setAttribute("opacity", ease(clamp(t * 3, 0, 1)).toFixed(2));
          mid.setAttribute("opacity", ease(clamp((t - 0.35) * 4, 0, 1)).toFixed(2));
          pr.setAttribute("opacity", ease(clamp((t - 0.45) * 3, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.8) * 5, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 4 — errors compound: teacher forcing vs self ============ */
  step("Training feeds gold prefixes; inference feeds its own. One slip at token 4 reroutes every later context.",
    "this mismatch is exposure bias — the reason generated text drifts off-topic",
    function (g) {
      TX(g, 40, 118, "Top: teacher forcing on gold tokens. Bottom: the model's own prefix after one wrong token.", { "font-size": 16 });
      var xs = [140, 260, 380, 500, 620];
      var tr = S("g", { opacity: 0 }, g);
      TX(tr, 60, 185, "train", { "font-size": 13, "font-weight": 700, fill: C.teal });
      xs.forEach(function (x, i) {
        S("circle", { cx: x, cy: 180, r: 9, fill: "none", stroke: C.teal, "stroke-width": 2 }, tr);
        if (i < 4) S("line", { x1: x + 9, y1: 180, x2: xs[i + 1] - 9, y2: 180, stroke: C.teal, "stroke-width": 2 }, tr);
      });
      TX(tr, 660, 185, "gold context", { "font-size": 12.5, fill: C.sub });
      var inf = S("g", { opacity: 0 }, g);
      TX(inf, 60, 275, "infer", { "font-size": 13, "font-weight": 700, fill: C.red });
      var ys = [270, 270, 270, 240, 215];
      xs.forEach(function (x, i) {
        S("circle", { cx: x, cy: ys[i], r: 9, fill: "none", stroke: i === 3 ? C.red : C.orange, "stroke-width": i === 3 ? 3 : 2 }, inf);
        if (i < 4) S("line", { x1: x + 9, y1: ys[i], x2: xs[i + 1] - 9, y2: ys[i + 1], stroke: C.orange, "stroke-width": 2 }, inf);
      });
      TX(inf, 500, 300, "slip here", { "font-size": 12.5, "font-weight": 700, "text-anchor": "middle", fill: C.red });
      TX(inf, 660, 220, "own context", { "font-size": 12.5, fill: C.sub });
      var note = TX(g, 40, 372, "After the slip the model conditions on a context it never saw in training — drift compounds.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "tokens in sentence", c: C.blue, x: 260 },
        { label: "slip at token", c: C.red, x: 500 },
        { label: "tokens re-contextualized", c: C.orange, x: 740 }
      ]);
      cnt.set(["5", "4", "2"]);
      return {
        update: function (t) {
          tr.setAttribute("opacity", ease(clamp(t * 3, 0, 1)).toFixed(2));
          inf.setAttribute("opacity", ease(clamp((t - 0.35) * 3, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.75) * 5, 0, 1)).toFixed(2));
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
    TX(svg, 40, 54, "Autoregressive generation", { "font-size": 21, fill: C.ink, "font-weight": 700 });
    TX(svg, 40, 84, "One token per pass: sample, append, repeat — with a cache that makes it cheap.", { "font-size": 14, fill: C.sub });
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
