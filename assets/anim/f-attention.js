/* Attention — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/f-attention.js.js"></script>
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

  /* ============ scene 1 — query and keys ============ */
  step("Attention is a soft lookup: one query asks, many keys answer.",
    "toy vectors (2-D): query q = [1, 0];  keys k₁ = [2, 0],  k₂ = [0, 1],  k₃ = [1, 1]",
    function (g) {
      var ox = 480, oy = 300, sc = 90, i;
      S("line", { x1: ox - 260, y1: oy, x2: ox + 260, y2: oy, stroke: C.line, "stroke-width": 1 }, g);
      S("line", { x1: ox, y1: oy - 200, x2: ox, y2: oy + 140, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, ox + 262, oy + 5, "x", { "font-size": 15, fill: C.dim });
      TX(g, ox + 8, oy - 202, "y", { "font-size": 15, fill: C.dim });
      function arrow(vec, color, label, lx, ly) {
        var x2 = ox + vec[0] * sc, y2 = oy - vec[1] * sc;
        var p = S("path", {
          d: "M" + ox + " " + oy + " L" + x2 + " " + y2, stroke: color, "stroke-width": 4,
          "stroke-linecap": "round", fill: "none"
        }, g);
        var ang = Math.atan2(y2 - oy, x2 - ox);
        S("path", {
          d: "M" + x2 + " " + y2 +
            " l" + (16 * Math.cos(ang + 2.6)).toFixed(1) + " " + (16 * Math.sin(ang + 2.6)).toFixed(1) +
            " M" + x2 + " " + y2 +
            " l" + (16 * Math.cos(ang - 2.6)).toFixed(1) + " " + (16 * Math.sin(ang - 2.6)).toFixed(1),
          fill: "none", stroke: color, "stroke-width": 3, "stroke-linecap": "round"
        }, g);
        var t = TX(g, lx, ly, label, { "font-size": 17, "font-weight": 700, fill: color, opacity: 0 });
        return { p: p, t: t };
      }
      var q = arrow([1, 0], C.orange, "query  q = [1, 0]", ox + 100, oy + 34);
      var k1 = arrow([2, 0], C.blue, "key 1  [2, 0]", ox + 160, oy - 14);
      var k2 = arrow([0, 1], C.blue, "key 2  [0, 1]", ox - 148, oy - 92);
      var k3 = arrow([1, 1], C.blue, "key 3  [1, 1]", ox + 96, oy - 96);
      TX(g, 40, 150, "each token carries vectors: a query (what it looks for)", { "font-size": 16, fill: C.sub });
      TX(g, 40, 176, "and keys (what it offers). Similar direction → relevant.", { "font-size": 16, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "query vectors" },
        { x: 480, c: C.blue, label: "keys to compare with" },
        { x: 780, c: C.teal, label: "vector size (toy)" }
      ]);
      var arrs = [q, k1, k2, k3];
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < arrs.length; i++) {
            var on = clamp(e * 4 - i, 0, 1);
            arrs[i].p.setAttribute("opacity", on);
            arrs[i].t.setAttribute("opacity", on);
          }
          ctr.set([fmt(1), fmt(3), fmt(2)]);
        }
      };
    });

  /* ============ scene 2 — scores = dot products ============ */
  step("Score each key: dot product q·k. Same direction → big score.",
    "q·k₁ = 1·2 + 0·0 = 2   ·   q·k₂ = 1·0 + 0·1 = 0   ·   q·k₃ = 1·1 + 0·1 = 1   (toy)",
    function (g) {
      var rows = [
        { name: "q · k₁", v: 2, c: C.teal },
        { name: "q · k₂", v: 0, c: C.grey },
        { name: "q · k₃", v: 1, c: C.blue }
      ], x0 = 300, y0 = 170, rh = 64, bw = 480, i;
      TX(g, 40, 140, "scores (toy numbers):", { "font-size": 16, fill: C.sub });
      var bars = [], labs = [];
      for (i = 0; i < 3; i++) {
        var y = y0 + i * rh;
        TX(g, 40, y + 26, rows[i].name, { "font-size": 19, "font-family": "monospace", fill: C.ink });
        bars.push(S("rect", { x: x0, y: y, width: 0, height: 34, rx: 5, fill: rows[i].c }, g));
        labs.push(TX(g, x0 + 10, y + 25, rows[i].v.toFixed(0), { "font-size": 18, "font-weight": 700, fill: C.ink, opacity: 0 }));
      }
      S("line", { x1: x0, y1: y0 - 12, x2: x0, y2: y0 + 3 * rh - 20, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 40, 400, "a score is just “how much do q and this key point the same way?”", { "font-size": 16, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "best score so far" },
        { x: 480, c: C.orange, label: "keys scored" },
        { x: 780, c: C.blue, label: "operation" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2, best = 0;
          for (i2 = 0; i2 < 3; i2++) {
            var on = clamp(e * 3.4 - i2, 0, 1);
            var w = rows[i2].v / 2 * bw * on;
            bars[i2].setAttribute("width", w);
            labs[i2].setAttribute("x", x0 + w + 10);
            labs[i2].setAttribute("opacity", on > 0.7 ? 1 : 0);
            if (on > 0.7) best = Math.max(best, rows[i2].v);
          }
          ctr.set([String(best), String(Math.min(3, Math.floor(e * 3) + (e > 0.05 ? 1 : 0))), "dot product"]);
        }
      };
    });

  /* ============ scene 3 — softmax turns scores into weights ============ */
  step("Softmax turns scores into weights that sum to 1.",
    "e² = 7.39,  e⁰ = 1.00,  e¹ = 2.72   →   sum = 11.11   →   weights 0.665 / 0.090 / 0.245  (toy)",
    function (g) {
      var rows = [
        { name: "key 1", v: 0.665, c: C.teal },
        { name: "key 2", v: 0.090, c: C.grey },
        { name: "key 3", v: 0.245, c: C.blue }
      ], x0 = 300, y0 = 170, rh = 64, bw = 480, i;
      TX(g, 40, 140, "weights = e^score / Σ e^score   (toy):", { "font-size": 16, fill: C.sub });
      var bars = [], labs = [];
      for (i = 0; i < 3; i++) {
        var y = y0 + i * rh;
        TX(g, 40, y + 26, rows[i].name, { "font-size": 19, fill: C.ink });
        bars.push(S("rect", { x: x0, y: y, width: 0, height: 34, rx: 5, fill: rows[i].c }, g));
        labs.push(TX(g, x0 + 10, y + 25, rows[i].v.toFixed(3), { "font-size": 18, "font-weight": 700, fill: C.ink, opacity: 0 }));
      }
      S("line", { x1: x0, y1: y0 - 12, x2: x0, y2: y0 + 3 * rh - 20, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 40, 400, "bigger score → exponentially bigger weight; the three always add up to 100%", { "font-size": 16, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "weight on key 1" },
        { x: 480, c: C.orange, label: "sum of weights" },
        { x: 780, c: C.blue, label: "keys" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2, sum = 0;
          for (i2 = 0; i2 < 3; i2++) {
            var on = clamp(e * 3.4 - i2, 0, 1);
            var w = rows[i2].v / 0.665 * bw * on;
            bars[i2].setAttribute("width", w);
            labs[i2].setAttribute("x", x0 + w + 10);
            labs[i2].setAttribute("opacity", on > 0.7 ? 1 : 0);
            sum += rows[i2].v * on;
          }
          ctr.set([sum > 0.05 ? (rows[0].v * clamp(e * 3.4, 0, 1)).toFixed(3) : "—", sum.toFixed(3), fmt(3)]);
        }
      };
    });

  /* ============ scene 4 — weighted sum of values ============ */
  step("The output blends the values by those weights.",
    "out = 0.665·[1,0] + 0.090·[0,1] + 0.245·[0.5,0.5] = [0.788, 0.212]   (toy)",
    function (g) {
      var ox = 300, oy = 300, sc = 110, i;
      S("line", { x1: ox - 200, y1: oy, x2: ox + 420, y2: oy, stroke: C.line, "stroke-width": 1 }, g);
      S("line", { x1: ox, y1: oy - 220, x2: ox, y2: oy + 120, stroke: C.line, "stroke-width": 1 }, g);
      var V = [[1, 0], [0, 1], [0.5, 0.5]], W = [0.665, 0.090, 0.245];
      var outs = [], labs = [];
      for (i = 0; i < 3; i++) {
        var x2 = ox + V[i][0] * sc, y2 = oy - V[i][1] * sc;
        outs.push(S("path", {
          d: "M" + ox + " " + oy + " L" + x2 + " " + y2, stroke: C.blue, "stroke-width": 2 + W[i] * 14,
          "stroke-linecap": "round", fill: "none", opacity: 0
        }, g));
        labs.push(TX(g, x2 + 10, y2 - 8, "v" + (i + 1) + "  ×" + W[i].toFixed(3), { "font-size": 15, fill: C.sub, opacity: 0 }));
      }
      var outv = [0.788, 0.212];
      var res = S("path", {
        d: "M" + ox + " " + oy + " L" + (ox + outv[0] * sc) + " " + (oy - outv[1] * sc),
        stroke: C.teal, "stroke-width": 6, "stroke-linecap": "round", fill: "none", opacity: 0
      }, g);
      var resLab = TX(g, ox + outv[0] * sc + 20, oy - outv[1] * sc - 22, "out = [0.788, 0.212]", { "font-size": 18, "font-weight": 700, fill: C.teal, opacity: 0 });
      TX(g, 620, 170, "line thickness = weight", { "font-size": 15, fill: C.dim });
      TX(g, 620, 194, "thick value pulls the output", { "font-size": 15, fill: C.dim });
      TX(g, 620, 218, "toward itself", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "weights used" },
        { x: 480, c: C.teal, label: "output vector" },
        { x: 780, c: C.blue, label: "values mixed" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < 3; i2++) {
            var on = clamp(e * 3 - i2, 0, 1);
            outs[i2].setAttribute("opacity", on);
            labs[i2].setAttribute("opacity", on);
          }
          var ro = clamp(e * 3 - 2.4, 0, 1);
          res.setAttribute("opacity", ro);
          resLab.setAttribute("opacity", ro);
          ctr.set([fmt(3), ro > 0.9 ? "[0.79, 0.21]" : "…", fmt(3)]);
        }
      };
    });

  /* ============ scene 5 — the big picture ============ */
  step("Every token does this at once, against every other token.",
    "one query → weights over all keys → one blended value; a Transformer layer runs this for all tokens in parallel",
    function (g) {
      var words = ["the", "cat", "sat", "on", "mat"], i;
      var pitch = 170, x0 = 120, y = 250;
      var boxes = [];
      for (i = 0; i < 5; i++) {
        boxes.push(S("rect", { x: x0 + i * pitch, y: y, width: 120, height: 46, rx: 10, fill: "#1a222c", stroke: C.line, "stroke-width": 1.5 }, g));
        TX(g, x0 + i * pitch + 60, y + 30, words[i], { "font-size": 18, fill: C.ink, "text-anchor": "middle" });
      }
      var arcs = [];
      for (i = 0; i < 5; i++)
        for (var j = 0; j < 5; j++) {
          if (i === j) continue;
          var el = S("path", {
            d: "M" + (x0 + i * pitch + 60) + " " + y + " Q" + (x0 + (i + j) / 2 * pitch + 60) + " " + (y - 90 - Math.abs(i - j) * 14) + " " + (x0 + j * pitch + 60) + " " + (y - 4),
            fill: "none", stroke: j === 1 ? C.teal : C.line, "stroke-width": j === 1 ? 2.4 : 1.2, opacity: 0
          }, g);
          arcs.push({ el: el, len: el.getTotalLength(), hot: j === 1 });
        }
      TX(g, 480, 360, "every token asks every other: “are you relevant to me?” — arrows into “cat” light up", { "font-size": 17, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 390, "(toy example — each arrow is one query→key comparison)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "tokens attending" },
        { x: 480, c: C.teal, label: "weights sum to" },
        { x: 780, c: C.blue, label: "per token" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < arcs.length; i2++) {
            var a = arcs[i2], on = clamp(e * 1.6 - i2 * 0.02, 0, 1);
            a.el.setAttribute("stroke-dasharray", a.len);
            a.el.setAttribute("stroke-dashoffset", a.len * (1 - on));
            a.el.setAttribute("opacity", on * (a.hot ? 0.95 : 0.5));
          }
          ctr.set([fmt(5), "1.00", fmt(5)]);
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
    TX(svg, 40, 54, "How attention picks what to look at", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One query, many keys: score by similarity, softmax into weights, blend the values.", { "font-size": 17, fill: C.sub });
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