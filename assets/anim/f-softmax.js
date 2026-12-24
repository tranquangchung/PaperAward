/* Softmax — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/f-softmax.js.js"></script>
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

  /* ============ scene 1 — raw logits ============ */
  step("A classifier ends with one raw score (a logit) per class.",
    "toy logits for the image 'a cat on a mat': cat 3.0 · dog 1.0 · bird 0.5 — any real numbers, even negative",
    function (g) {
      var rows = [
        { name: "cat", v: 3.0, c: C.teal },
        { name: "dog", v: 1.0, c: C.blue },
        { name: "bird", v: 0.5, c: C.grey }
      ], x0 = 330, y0 = 170, rh = 74, bw = 420, maxV = 3.0, i;
      TX(g, 40, 140, "final-layer scores before softmax (toy):", { "font-size": 16, fill: C.sub });
      var bars = [], labs = [];
      for (i = 0; i < 3; i++) {
        var y = y0 + i * rh;
        TX(g, 40, y + 30, rows[i].name, { "font-size": 24, "font-weight": 800, fill: rows[i].c === C.grey ? C.sub : rows[i].c });
        bars.push(S("rect", { x: x0, y: y, width: 0, height: 42, rx: 6, fill: rows[i].c }, g));
        labs.push(TX(g, x0 + 10, y + 30, rows[i].v.toFixed(1), { "font-size": 20, "font-weight": 700, fill: C.ink, opacity: 0 }));
      }
      S("line", { x1: x0, y1: y0 - 14, x2: x0, y2: y0 + 3 * rh - 32, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 40, 400, "bigger logit = the model likes that class more — but these numbers aren't probabilities yet", { "font-size": 16, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "classes (toy)" },
        { x: 480, c: C.orange, label: "top logit" },
        { x: 780, c: C.blue, label: "is it a probability?" }
      ]);
      ctr.set(["3", "3.0", "no"]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < 3; i2++) {
            var on = clamp(e * 3 - i2, 0, 1);
            var w = bw * (rows[i2].v / maxV) * on;
            bars[i2].setAttribute("width", Math.max(0, w));
            labs[i2].setAttribute("opacity", on);
            labs[i2].setAttribute("x", x0 + Math.max(0, w) + 12);
          }
        }
      };
    });

  /* ============ scene 2 — exponentiate ============ */
  step("Softmax step 1: exponentiate every logit.",
    "e³ = 20.09 · e¹ = 2.72 · e⁰·⁵ = 1.65 → sum = 24.45   (toy) — exp turns any real number positive and stretches gaps",
    function (g) {
      var rows = [
        { name: "cat", logit: "3.0", ex: "20.09", c: C.teal },
        { name: "dog", logit: "1.0", ex: "2.72", c: C.blue },
        { name: "bird", logit: "0.5", ex: "1.65", c: C.grey }
      ], i;
      TX(g, 40, 150, "e^logit:", { "font-size": 17, fill: C.sub });
      for (i = 0; i < 3; i++) {
        var y = 200 + i * 66;
        TX(g, 60, y, rows[i].name, { "font-size": 22, "font-weight": 800, fill: rows[i].c === C.grey ? C.sub : rows[i].c });
        TX(g, 220, y, rows[i].logit, { "font-size": 20, fill: C.sub });
        S("path", { d: "M280 " + (y - 7) + " L330 " + (y - 7), stroke: C.dim, "stroke-width": 2.5, fill: "none" }, g);
        S("path", { d: "M330 " + (y - 7) + " l-9 -6 M330 " + (y - 7) + " l-9 6", stroke: C.dim, "stroke-width": 2.5, fill: "none" }, g);
        var t = TX(g, 356, y, rows[i].ex, { "font-size": 26, "font-weight": 800, fill: C.ink, opacity: 0 });
        rows[i].tx = t;
      }
      var sumTx = TX(g, 356, 366, "", { "font-size": 20, "font-weight": 700, fill: C.orange, opacity: 0 });
      TX(g, 40, 400, "exp makes everything positive and amplifies the leader — 3.0 beats 0.5 by 6×, but exp makes it 12×", { "font-size": 16, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "e^3 (cat)" },
        { x: 480, c: C.orange, label: "sum of exps" },
        { x: 780, c: C.blue, label: "e^0.5 (bird)" }
      ]);
      ctr.set(["20.09", "24.45", "1.65"]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < 3; i2++) rows[i2].tx.setAttribute("opacity", clamp(e * 3 - i2, 0, 1));
          sumTx.setAttribute("opacity", clamp(e * 3 - 2.2, 0, 1));
          sumTx.textContent = "Σ = 20.09 + 2.72 + 1.65 = 24.45";
        }
      };
    });

  /* ============ scene 3 — normalize ============ */
  step("Softmax step 2: divide by the sum → probabilities that add up to 1.",
    "cat 20.09/24.45 = 0.821 · dog 2.72/24.45 = 0.111 · bird 1.65/24.45 = 0.067 → sum = 1.000   (toy)",
    function (g) {
      var rows = [
        { name: "cat", p: 0.821, c: C.teal },
        { name: "dog", p: 0.111, c: C.blue },
        { name: "bird", p: 0.067, c: C.grey }
      ], x0 = 330, y0 = 180, rh = 80, bw = 440, i;
      TX(g, 40, 146, "probability = e^logit / Σ e^logit   (toy):", { "font-size": 17, fill: C.sub });
      var bars = [], labs = [];
      for (i = 0; i < 3; i++) {
        var y = y0 + i * rh;
        TX(g, 40, y + 32, rows[i].name, { "font-size": 24, "font-weight": 800, fill: rows[i].c === C.grey ? C.sub : rows[i].c });
        bars.push(S("rect", { x: x0, y: y, width: 0, height: 44, rx: 6, fill: rows[i].c }, g));
        labs.push(TX(g, x0 + 10, y + 31, rows[i].p.toFixed(3), { "font-size": 20, "font-weight": 700, fill: C.ink, opacity: 0 }));
      }
      S("line", { x1: x0, y1: y0 - 14, x2: x0, y2: y0 + 3 * rh - 34, stroke: C.line, "stroke-width": 1 }, g);
      var read = TX(g, 40, 404, "“the model is 82.1% sure this is a cat”", { "font-size": 18, "font-weight": 700, fill: C.teal, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "P(cat)" },
        { x: 480, c: C.orange, label: "P(dog)" },
        { x: 780, c: C.grey, label: "P(bird)" }
      ]);
      ctr.set(["0.821", "0.111", "0.067"]);
      return {
        update: function (t) {
          var e = ease(t), i2, sum = 0;
          for (i2 = 0; i2 < 3; i2++) {
            var on = clamp(e * 3 - i2, 0, 1);
            var w = bw * rows[i2].p * on;
            bars[i2].setAttribute("width", Math.max(0, w));
            labs[i2].setAttribute("opacity", on);
            labs[i2].setAttribute("x", x0 + Math.max(0, w) + 12);
            sum += rows[i2].p * on;
          }
          read.setAttribute("opacity", clamp(e * 3 - 2.2, 0, 1));
        }
      };
    });

  /* ============ scene 4 — temperature ============ */
  step("Temperature T reshapes the whole distribution.",
    "same logits [3, 1, 0.5] · T = 0.5 sharpens → [0.976, 0.018, 0.007] · T = 2 flattens → [0.604, 0.222, 0.173]   (toy)",
    function (g) {
      var rows = [
        { T: "T = 0.5  (sharper)", p: [0.976, 0.018, 0.007], c: [C.teal, C.blue, C.grey] },
        { T: "T = 1    (normal)", p: [0.821, 0.111, 0.067], c: [C.teal, C.blue, C.grey] },
        { T: "T = 2    (flatter)", p: [0.604, 0.222, 0.173], c: [C.teal, C.blue, C.grey] }
      ], bx = 240, bwid = 560, y0 = 160, rh = 92, i, j;
      TX(g, 40, 130, "softmax(logit / T) — one knob, same scores:", { "font-size": 17, fill: C.sub });
      var segs = [];
      for (i = 0; i < 3; i++) {
        var y = y0 + i * rh;
        TX(g, 40, y + 30, rows[i].T, { "font-size": 18, "font-weight": 700, fill: C.ink });
        var seg = [], x = bx;
        for (j = 0; j < 3; j++) {
          var w = bwid * rows[i].p[j];
          seg.push({
            el: S("rect", { x: x, y: y, width: 0, height: 40, fill: rows[i].c[j], opacity: j === 2 ? 0.55 : 1 }, g),
            x: x, w: w
          });
          x += w;
        }
        segs.push(seg);
        rows[i].lab = TX(g, bx, y + 62, "", { "font-size": 15, fill: C.dim });
      }
      TX(g, 480, 130, "low T → sharper · high T → flatter", { "font-size": 16, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "P(cat) at T = 0.5" },
        { x: 480, c: C.orange, label: "P(cat) at T = 2" },
        { x: 780, c: C.blue, label: "logits change?" }
      ]);
      ctr.set(["0.976", "0.604", "no"]);
      return {
        update: function (t) {
          var e = ease(t), i2, j2;
          for (i2 = 0; i2 < 3; i2++) {
            var on = clamp(e * 4 - i2, 0, 1);
            for (j2 = 0; j2 < 3; j2++) segs[i2][j2].el.setAttribute("width", Math.max(0, segs[i2][j2].w * on));
            rows[i2].lab.textContent = "cat " + (rows[i2].p[0] * on).toFixed(3) + " · dog " + (rows[i2].p[1] * on).toFixed(3) + " · bird " + (rows[i2].p[2] * on).toFixed(3);
          }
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
    TX(svg, 40, 54, "How softmax turns scores into probabilities", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Exponentiate, divide by the sum — and one knob (temperature) controls how sharp the result is.", { "font-size": 17, fill: C.sub });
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