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
  function lerp(a, b, t) { return t < a ? a : t > b ? b : a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var DUR = 2600, HOLD = 500;
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": "600", "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label above + value at end */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(0, w * frac));
        if (showVal) val.setAttribute("opacity", 1);
      }
    };
  }

  function arrow(g, x1, y1, x2, y2, col, dash) {
    var a = { stroke: col || C.dim, "stroke-width": 1.6, fill: "none" };
    if (dash) a["stroke-dasharray"] = dash;
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2 }, g) .setAttribute("stroke", col || C.dim);
    var ln = g.lastChild; ln.setAttribute("stroke-width", 1.6);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var p = S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 8 * Math.cos(ang - 0.4)) + " " + (y2 - 8 * Math.sin(ang - 0.4)) +
         " L " + (x2 - 8 * Math.cos(ang + 0.4)) + " " + (y2 - 8 * Math.sin(ang + 0.4)) + " Z",
      fill: col || C.dim
    }, g);
    return ln;
  }

  /* ---------- Scene 1: the mismatch ---------- */
  step(
    "Training feeds truth; inference feeds the model its own words — the gap is exposure bias.",
    "Teacher forcing never shows a trained model its own mistakes until deployment.",
    function (g) {
      heading(g, "The train–inference mismatch");
      function chain(y, label, col) {
        TX(g, 60, y - 18, label, { "font-size": 15, "font-weight": 700, fill: col });
        var boxes = [["X", 90], ["h(t-1)", 250], ["h(t)", 410], ["softmax", 570], ["loss", 760]];
        boxes.forEach(function (b, i) {
          S("rect", { x: b[1], y: y, width: 120, height: 44, rx: 9, fill: C.line, stroke: col, "stroke-width": 1.2 }, g);
          TX(g, b[1] + 60, y + 27, b[0], { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
          if (i > 0) arrow(g, boxes[i - 1][1] + 120, y + 22, b[1], y + 22, C.dim);
        });
        return boxes;
      }
      var tr = chain(170, "TRAIN  (teacher forcing)", C.teal);
      arrow(g, tr[1][1] + 60, 268, tr[1][1] + 60, 214, C.teal);
      TX(g, tr[1][1] + 70, 284, "true y(t-1)", { "font-size": 14, fill: C.teal });
      var inf = chain(360, "INFERENCE  (deployment)", C.red);
      S("path", { d: "M 630 404 C 630 470 470 470 470 408", stroke: C.red, "stroke-width": 1.6, fill: "none", "stroke-dasharray": "5 4" }, g);
      arrow(g, 470, 410, 470, 404, C.red);
      TX(g, 480, 466, "own previous token", { "font-size": 14, fill: C.red });
      var note = TX(g, 60, 470, "one early mistake → unseen state → errors compound", { "font-size": 15, fill: C.orange });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          note.setAttribute("opacity", ease(t * 3 - 1.4));
        }
      };
    }
  );

  /* ---------- Scene 2: the coin flip ---------- */
  step(
    "One coin per token: with probability εᵢ feed truth, else the model's own sample or argmax.",
    "Per-token flips; gradients never flow through the coin decision.",
    function (g) {
      heading(g, "Scheduled sampling: a coin per token");
      S("rect", { x: 90, y: 250, width: 130, height: 48, rx: 9, fill: C.line, stroke: C.dim, "stroke-width": 1.2 }, g);
      TX(g, 155, 280, "h(t-1)", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      S("rect", { x: 640, y: 250, width: 120, height: 48, rx: 9, fill: C.line, stroke: C.dim, "stroke-width": 1.2 }, g);
      TX(g, 700, 280, "h(t)", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      arrow(g, 220, 274, 640, 274, C.dim);
      var coin = S("circle", { cx: 430, cy: 274, r: 34, fill: C.line, stroke: C.orange, "stroke-width": 2.5 }, g);
      TX(g, 430, 280, "coin", { "font-size": 15, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 430, 336, "εᵢ = P(truth)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      /* truth branch (top) */
      var up = S("g", null, g);
      S("path", { d: "M 430 240 C 430 170 560 170 660 246", stroke: C.teal, "stroke-width": 1.8, fill: "none" }, up);
      arrow(g, 655, 242, 662, 248, C.teal);
      S("rect", { x: 450, y: 140, width: 170, height: 40, rx: 8, fill: C.line, stroke: C.teal, "stroke-width": 1.2 }, up);
      TX(up, 535, 165, "true y(t-1)", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      TX(up, 300, 190, "prob εᵢ", { "font-size": 14, fill: C.teal });
      /* sample branch (bottom) */
      var dn = S("g", null, g);
      S("path", { d: "M 430 308 C 430 390 560 390 660 302", stroke: C.blue, "stroke-width": 1.8, fill: "none" }, dn);
      arrow(g, 655, 306, 662, 300, C.blue);
      S("rect", { x: 430, y: 380, width: 230, height: 40, rx: 8, fill: C.line, stroke: C.blue, "stroke-width": 1.2 }, dn);
      TX(dn, 545, 405, "sample / argmax ŷ(t-1)", { "font-size": 15, fill: C.blue, "text-anchor": "middle" });
      TX(dn, 292, 366, "prob 1−εᵢ", { "font-size": 14, fill: C.blue });
      var noGrad = TX(g, 60, 470, "no gradient is back-propagated through the coin", { "font-size": 15, fill: C.orange });
      noGrad.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var phase = ease(t * 4 - 0.6);
          up.setAttribute("opacity", 0.35 + 0.65 * Math.abs(Math.cos(phase * Math.PI)));
          dn.setAttribute("opacity", 0.35 + 0.65 * Math.abs(Math.sin(phase * Math.PI)));
          noGrad.setAttribute("opacity", ease(t * 3 - 1.6));
        }
      };
    }
  );

  /* ---------- Scene 3: schedules ---------- */
  step(
    "εᵢ decays on a schedule: exponential drops fast, linear is straight, inverse sigmoid lingers.",
    "Figure 2 of the paper: three decays of ε from 1 to 0 over 1000 steps.",
    function (g) {
      heading(g, "Three decay schedules for εᵢ");
      var x0 = 120, x1 = 760, y0 = 420, y1 = 160;
      S("line", { x1: x0, y1: y0, x2: x1, y2: y0, stroke: C.dim, "stroke-width": 1.4 }, g);
      S("line", { x1: x0, y1: y0, x2: x0, y2: y1, stroke: C.dim, "stroke-width": 1.4 }, g);
      TX(g, x0 - 14, y0 + 5, "0", { "font-size": 13, fill: C.dim });
      TX(g, x0 - 30, y1 + 5, "1", { "font-size": 13, fill: C.dim });
      TX(g, x1 - 20, y0 + 24, "1000 steps", { "font-size": 13, fill: C.dim });
      function pts(fn) {
        var out = [];
        for (var i = 0; i <= 100; i++) {
          var x = x0 + (x1 - x0) * i / 100;
          var y = y0 + (y1 - y0) * fn(i / 100);
          out.push(x.toFixed(1) + "," + y.toFixed(1));
        }
        return out;
      }
      var curves = [
        { col: C.red, fn: function (u) { return Math.pow(0.002, u); }, name: "exponential k^i" },
        { col: C.blue, fn: function (u) { return 1 - u; }, name: "linear max(ε, k−ci)" },
        { col: C.teal, fn: function (u) { return 1 / (1 + Math.exp((u - 0.65) / 0.12)); }, name: "inverse sigmoid" }
      ];
      var polys = curves.map(function (cv) {
        var p = S("polyline", { points: "", fill: "none", stroke: cv.col, "stroke-width": 2.4 }, g);
        return { el: p, all: pts(cv.fn) };
      });
      curves.forEach(function (cv, i) {
        S("rect", { x: 790, y: 190 + i * 30, width: 22, height: 6, rx: 3, fill: cv.col }, g);
        TX(g, 820, 198 + i * 30, cv.name, { "font-size": 14, fill: C.sub });
      });
      var note = TX(g, 60, 470, "εᵢ = 1: vanilla training — εᵢ = 0: trained exactly like inference", { "font-size": 15, fill: C.orange });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var n = Math.floor(101 * ease(t * 1.6));
          polys.forEach(function (p) { p.el.setAttribute("points", p.all.slice(0, n).join(" ")); });
          note.setAttribute("opacity", ease(t * 3 - 1.5));
        }
      };
    }
  );

  /* ---------- Scene 4: per-token vs per-sequence ---------- */
  step(
    "Flip once per sequence and early errors run unchecked — as bad as always sampling.",
    "Per-token flips score 30.6 BLEU-4; per-sequence flips collapse toward the always-sampling regime.",
    function (g) {
      heading(g, "The coin must flip per token");
      TX(g, 60, 180, "per token:", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(g, 60, 330, "per sequence:", { "font-size": 15, "font-weight": 700, fill: C.red });
      var toks = ["the", "cat", "sat", "on", "mat", ".", "<EOS>", "" ];
      var top = [], bot = [];
      toks.forEach(function (w, i) {
        if (!w) return;
        var x = 190 + i * 92;
        var okTop = i % 2 === 0;
        S("rect", { x: x, y: 200, width: 76, height: 36, rx: 7, fill: C.line, stroke: okTop ? C.teal : C.blue, "stroke-width": 1.4 }, g);
        TX(g, x + 38, 224, w, { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
        S("circle", { cx: x + 38, cy: 178, r: 5, fill: i % 2 === 0 ? C.teal : C.blue }, g);
        var bad = i >= 1;
        S("rect", { x: x, y: 350, width: 76, height: 36, rx: 7, fill: C.line, stroke: bad ? C.red : C.teal, "stroke-width": 1.4 }, g);
        TX(g, x + 38, 374, w, { "font-size": 14, fill: bad ? C.red : C.ink, "text-anchor": "middle" });
        top.push(x); bot.push(x);
      });
      S("circle", { cx: 160, cy: 368, r: 8, fill: C.red }, g);
      TX(g, 132, 344, "one coin", { "font-size": 13, fill: C.red });
      TX(g, 148, 156, "a coin per step", { "font-size": 13, fill: C.sub });
      var note = TX(g, 60, 470, "always sampling: BLEU-4 11.2, CIDEr 49.7 — the model never recovers", { "font-size": 15, fill: C.orange });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) { note.setAttribute("opacity", ease(t * 3 - 1.4)); }
      };
    }
  );

  /* ---------- Scene 5: MSCOCO ---------- */
  step(
    "MSCOCO dev BLEU-4: scheduled sampling beats baseline, dropout and uniform mixing.",
    "Ensembling 5 SS models reaches 32.3 BLEU-4 / 98.7 CIDEr — first in the 2015 MSCOCO captioning challenge.",
    function (g) {
      heading(g, "Image captioning on MSCOCO (BLEU-4)");
      var rows = [
        ["Always sampling", 11.2, C.red],
        ["Baseline", 28.8, C.dim],
        ["Baseline + dropout", 28.1, C.dim],
        ["Uniform scheduled sampling", 29.2, C.blue],
        ["Scheduled sampling", 30.6, C.teal],
        ["SS ensemble of 5", 32.3, C.teal]
      ];
      var bars = rows.map(function (r, i) {
        return { b: hbar(g, 330, 150 + i * 55, r[1] * 15, 24, r[2], r[0], r[1].toFixed(1)), f: r[1] / 33 };
      });
      return {
        update: function (t) {
          bars.forEach(function (o, i) { o.b.set(ease(t * 2.2 - i * 0.22), ease(t * 2.2 - i * 0.22) > 0.9); });
        }
      };
    }
  );

  /* ---------- Scene 6: headline across tasks ---------- */
  step(
    "The cure travels: captioning, parsing and speech all improve under scheduled sampling.",
    "TIMIT decoding FER 46.0 → 34.5; WSJ F1 86.54 → 88.68; MSCOCO BLEU-4 28.8 → 30.6.",
    function (g) {
      heading(g, "One fix, three tasks");
      var groups = [
        { name: "MSCOCO captioning (BLEU-4)", a: ["baseline", 28.8], b: ["sched. sampling", 30.6], scale: function (v) { return v * 6.2; }, note: "+1.8, and 1st in the 2015 challenge", col: C.teal },
        { name: "WSJ parsing (F1)", a: ["baseline", 86.54], b: ["SS + dropout", 88.68], scale: function (v) { return (v - 84) * 42; }, note: "+2.14 F1 over baseline", col: C.teal },
        { name: "TIMIT speech (FER)", a: ["baseline", 46.0], b: ["SS 0.25→0", 34.5], scale: function (v) { return v * 4.2; }, note: "lower better: −11.5 pts of frame error", col: C.teal }
      ];
      var bars = [];
      groups.forEach(function (gr, gi) {
        var y = 152 + gi * 116;
        TX(g, 60, y - 10, gr.name, { "font-size": 15, "font-weight": 700, fill: C.ink });
        var b1 = hbar(g, 330, y, gr.scale(gr.a[1]), 20, C.dim, gr.a[0], gr.a[1].toFixed(1));
        var b2 = hbar(g, 330, y + 42, gr.scale(gr.b[1]), 20, gr.col, gr.b[0], gr.b[1].toFixed(1));
        bars.push([b1, b2]);
        var nt = TX(g, 640, y + 56, gr.note, { "font-size": 14, fill: C.orange });
        nt.setAttribute("opacity", 0);
        gr.nt = nt;
      });
      return {
        update: function (t) {
          bars.forEach(function (pr, i) {
            pr[0].set(ease(t * 2 - i * 0.3), ease(t * 2 - i * 0.3) > 0.9);
            pr[1].set(ease(t * 2 - 0.25 - i * 0.3), ease(t * 2 - 0.25 - i * 0.3) > 0.9);
            groups[i].nt.setAttribute("opacity", ease(t * 2.4 - 1.2 - i * 0.25));
          });
        }
      };
    }
  );

  /* ---------- mount ---------- */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Scheduled Sampling in six scenes", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Bengio, Vinyals, Jaitly & Shazeer, NeurIPS 2015 — feed the model its own previous token, less and less often.",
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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