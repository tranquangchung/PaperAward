/* RoPE: rotate q and k by position — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/roformer-arxiv2021.js"></script>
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
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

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

(function () {
  function vecArrow(g, cx, cy, r, color, w) {
    var a = arrow(g, cx, cy, r, color, w || 3);
    return a;
  }

  step("the usual fix adds a position vector - and it leaks", "the constraint (Eq. 11): attention scores should see how far apart, not where", function (g) {
    var want = S("rect", { x: 280, y: 136, width: 400, height: 54, rx: 10, fill: "rgba(45,212,167,0.08)", stroke: C.teal, opacity: 0 }, g);
    var wantT = TX(g, 480, 170, "want:   score = g(q, k, m - n)  only", { "font-size": 18, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var lanes = [];
    var tok = [["cat", "m = 0", 240], ["sat", "n = 3", 320]];
    for (var i = 0; i < 2; i++) {
      var y = tok[i][2];
      var tb = S("rect", { x: 110, y: y, width: 130, height: 44, rx: 9, fill: "#151c25", stroke: C.line, opacity: 0 }, g);
      var tt = TX(g, 175, y + 28, "'" + tok[i][0] + "'", { "font-size": 16, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var ab = S("rect", { x: 300, y: y, width: 200, height: 44, rx: 9, fill: "#151c25", stroke: C.line, opacity: 0 }, g);
      var at = TX(g, 400, y + 28, "[emb]  +  [pos(" + tok[i][1].split(" ")[0] + ")]", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var a1 = arrow(g, 248, y + 22, 44, C.dim, 2);
      var pos = TX(g, 520, y + 28, "absolute pos added in", { "font-size": 14, fill: C.orange, opacity: 0 });
      lanes.push([tb, tt, ab, at, pos, a1]);
    }
    var sc = S("rect", { x: 680, y: 250, width: 170, height: 68, rx: 10, fill: "rgba(244,88,122,0.10)", stroke: C.red, opacity: 0 }, g);
    var sct = TX(g, 765, 280, "score f(q,m,k,n)", { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
    var scs = TX(g, 765, 302, "depends on m and n", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var note = TX(g, 480, 396, "addition mixes absolute position into every product - linear attention is blocked", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var ct = makeCounters(g, [{ x: 180, c: C.orange, label: "added per token" }, { x: 480, c: C.red, label: "purely relative score" }, { x: 780, c: C.teal, label: "what attention should see" }]);
    return {
      update: function (t) {
        var e0 = ease(t / 0.18);
        want.setAttribute("opacity", e0); wantT.setAttribute("opacity", e0);
        for (var i = 0; i < lanes.length; i++) {
          var e = ease((t - 0.2 - i * 0.12) / 0.16);
          lanes[i][0].setAttribute("opacity", e); lanes[i][1].setAttribute("opacity", e);
          lanes[i][2].setAttribute("opacity", e); lanes[i][3].setAttribute("opacity", e);
          lanes[i][4].setAttribute("opacity", e); lanes[i][5].grow(e);
        }
        var e2 = ease((t - 0.55) / 0.2);
        sc.setAttribute("opacity", e2); sct.setAttribute("opacity", e2); scs.setAttribute("opacity", e2);
        note.setAttribute("opacity", ease((t - 0.78) / 0.2));
        ct.set(["+ pos", "0", "m - n"]);
      }
    };
  });

  step("in 2D, rotation solves it in one line of complex algebra", "read each 2D pair as a complex number; multiplying adds angles (toy: m = 0, n = 3, \u03B8 = 1.0)", function (g) {
    var cx = 270, cy = 268, r = 100;
    S("circle", { cx: cx, cy: cy, r: r, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
    var qv = vecArrow(g, cx, cy, r - 6, C.teal, 3);
    var kg = S("g", {}, g);
    var kv = arrow(kg, cx, cy, r - 6, C.red, 3);
    var ql = TX(g, cx + r + 8, cy + 5, "q (m)", { "font-size": 15, fill: C.teal, opacity: 0 });
    var arcL = TX(g, cx + 20, cy - 26, "", { "font-size": 15, fill: C.orange, opacity: 0 });
    var lines = [
      "read each pair as a complex number",
      "q  <-  q \u00B7 e^(i\u00B7m\u00B7\u03B8)",
      "k  <-  k \u00B7 e^(i\u00B7n\u00B7\u03B8)",
      "q\u00B7k picks up e^(i(m-n)\u00B7\u03B8)"
    ];
    var lt = [];
    for (var i = 0; i < lines.length; i++) {
      lt.push(TX(g, 470, 196 + i * 40, lines[i], { "font-size": 17, fill: i === 3 ? C.teal : C.sub, "font-weight": i === 3 ? 700 : 400, opacity: 0 }));
    }
    var note = TX(g, 480, 396, "only the difference of angles survives - absolute position cancels out", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var ct = makeCounters(g, [{ x: 180, c: C.orange, label: "angle between q and k (rad)" }, { x: 480, c: C.red, label: "cos of that angle" }, { x: 780, c: C.blue, label: "identity, not a hack" }]);
    return {
      update: function (t) {
        var e = ease((t - 0.1) / 0.5);
        qv.grow(ease(t / 0.2));
        var ang = 3 * e;
        kg.setAttribute("transform", "rotate(" + (ang * 180 / Math.PI) + " " + cx + " " + cy + ")");
        kv.grow(ease((t - 0.08) / 0.2));
        ql.setAttribute("opacity", ease(t / 0.15));
        arcL.setAttribute("opacity", e);
        arcL.textContent = (ang).toFixed(1) + " rad";
        for (var i = 0; i < lt.length; i++) lt[i].setAttribute("opacity", ease((t - 0.15 - i * 0.1) / 0.14));
        note.setAttribute("opacity", ease((t - 0.72) / 0.2));
        ct.set([ang.toFixed(1), "cos(" + ang.toFixed(1) + ")", "1 line"]);
      }
    };
  });
  step("d = 4: a fast pair and a slow pair read distance differently", "toy numbers: \u03B8 = (1.0, 0.01), positions m = 0 and n = 3 - 3 steps apart", function (g) {
    function dial(cx, cy, r, label, sub, angRad, cosv, col) {
      S("circle", { cx: cx, cy: cy, r: r, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      var kg = S("g", { transform: "rotate(" + angRad * 180 / Math.PI + " " + cx + " " + cy + ")" }, g);
      var qv = arrow(g, cx, cy, r - 6, C.sub, 2.5);
      var kv = arrow(kg, cx, cy, r - 6, col, 3);
      TX(g, cx, cy - r - 26, label, { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, cx, cy - r - 6, sub, { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var cv = TX(g, cx, cy + r + 34, cosv, { "font-size": 20, "font-weight": 800, fill: col, "text-anchor": "middle", opacity: 0 });
      return { qv: qv, kv: kv, cv: cv };
    }
    var a = dial(230, 230, 78, "pair 1 - fast", "\u03B8 = 1.0, key turns 3 rad", 3, "cos(3) = -0.99", C.red);
    var b = dial(600, 230, 78, "pair 2 - slow", "\u03B8 = 0.01, key turns 0.03 rad", 0.03, "cos(0.03) = +1.00", C.teal);
    var sum = TX(g, 480, 384, "score = (-0.99 + 1.00) / \u221A4 = 0.005  -  '3 steps apart', no absolute position anywhere", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var ct = makeCounters(g, [{ x: 180, c: C.red, label: "fast pair cancels far tokens" }, { x: 480, c: C.teal, label: "slow pair keeps similarity" }, { x: 780, c: C.ink, label: "combined score (toy)" }]);
    return {
      update: function (t) {
        var e = ease((t - 0.1) / 0.4);
        a.qv.grow(e); a.kv.grow(e); b.qv.grow(e); b.kv.grow(e);
        a.cv.setAttribute("opacity", ease((t - 0.45) / 0.2));
        b.cv.setAttribute("opacity", ease((t - 0.6) / 0.2));
        sum.setAttribute("opacity", ease((t - 0.75) / 0.2));
        ct.set(["-0.99", "+1.00", (0.005 * ease((t - 0.7) / 0.25)).toFixed(3)]);
      }
    };
  });

  step("rotations preserve length - so nothing can blow up", "orthogonality: the encoding can never rescale an activation", function (g) {
    var cx = 280, cy = 248, r = 95;
    S("circle", { cx: cx, cy: cy, r: r, fill: "none", stroke: C.line, "stroke-width": 1.5, "stroke-dasharray": "4 5" }, g);
    var vg = S("g", {}, g);
    var v = arrow(vg, cx, cy, r - 4, C.teal, 3.5);
    TX(g, cx, cy - r - 24, "one 2D pair, every position", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    var read = TX(g, cx, cy + r + 26, "norm = 1.00 at every angle", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
    var n1 = S("rect", { x: 520, y: 176, width: 330, height: 66, rx: 10, fill: "#151c25", stroke: C.line, opacity: 0 }, g);
    var n1t = TX(g, 540, 202, "training stays stable", { "font-size": 16, "font-weight": 700, fill: C.ink, opacity: 0 });
    var n1s = TX(g, 540, 226, "length-preserving map, no scale drift", { "font-size": 14, fill: C.dim, opacity: 0 });
    var n2 = S("rect", { x: 520, y: 258, width: 330, height: 66, rx: 10, fill: "#151c25", stroke: C.line, opacity: 0 }, g);
    var n2t = TX(g, 540, 284, "linear attention works", { "font-size": 16, "font-weight": 700, fill: C.teal, opacity: 0 });
    var n2s = TX(g, 540, 308, "rotate after the feature map - O(N)", { "font-size": 14, fill: C.dim, opacity: 0 });
    var note = TX(g, 480, 396, "no additive scheme has both properties - this is why RoPE outlived its GLUE scores", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var ct = makeCounters(g, [{ x: 180, c: C.teal, label: "vector norm, any position" }, { x: 480, c: C.ink, label: "scale drift" }, { x: 780, c: C.blue, label: "attention cost stays" }]);
    return {
      update: function (t) {
        var ang = 360 * ease(t) * 0.85;
        vg.setAttribute("transform", "rotate(" + ang + " " + cx + " " + cy + ")");
        v.grow(ease(t / 0.15));
        var e = ease((t - 0.35) / 0.2);
        n1.setAttribute("opacity", e); n1t.setAttribute("opacity", e); n1s.setAttribute("opacity", e);
        var e2 = ease((t - 0.55) / 0.2);
        n2.setAttribute("opacity", e2); n2t.setAttribute("opacity", e2); n2s.setAttribute("opacity", e2);
        note.setAttribute("opacity", ease((t - 0.78) / 0.2));
        ct.set(["1.00", "0", "O(N)"]);
      }
    };
  });

  step("swap it in: wins 3 of 6 GLUE tasks, big on QQP", "GLUE fine-tuning, RoFormer vs BERT (real numbers, paper Table 2) - bar = change", function (g) {
    var rows = [
      ["QQP", 71.2, 86.4], ["MRPC", 88.9, 89.5], ["STS-B", 85.8, 87.0],
      ["SST-2", 93.5, 90.7], ["QNLI", 90.5, 88.0], ["MNLI-m", 84.6, 80.2]
    ];
    var axisX = 430;
    S("line", { x1: axisX, y1: 136, x2: axisX, y2: 386, stroke: C.line, "stroke-width": 1.5 }, g);
    var els = [];
    for (var i = 0; i < rows.length; i++) {
      var y = 148 + i * 40, d = rows[i][2] - rows[i][1];
      TX(g, 150, y + 19, rows[i][0], { "font-size": 15, "font-weight": d > 0 ? 700 : 400, fill: d > 0 ? C.ink : C.sub });
      var w = Math.abs(d) / 15.2 * 200;
      var col = d > 0 ? C.teal : C.red;
      var bx = d > 0 ? axisX : axisX - w;
      var bar = S("rect", { x: bx, y: y + 4, width: w, height: 22, rx: 6, fill: col, opacity: 0 }, g);
      var vt = TX(g, d > 0 ? axisX + w + 10 : axisX - w - 10, y + 20, (d > 0 ? "+" : "") + d.toFixed(1), { "font-size": 15, "font-weight": 700, fill: col, "text-anchor": d > 0 ? "start" : "end", opacity: 0 });
      var st = TX(g, 700, y + 19, rows[i][1].toFixed(1) + "  ->  " + rows[i][2].toFixed(1), { "font-size": 14, fill: C.dim, opacity: 0 });
      els.push([bar, vt, st]);
    }
    var note = TX(g, 480, 396, "QQP +15.2 F1, but MNLI-m -4.4 - the design survived on properties, not on scores", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var ct = makeCounters(g, [{ x: 180, c: C.teal, label: "QQP change (F1)" }, { x: 480, c: C.ink, label: "GLUE tasks won" }, { x: 780, c: C.blue, label: "WMT14 En-De BLEU" }]);
    return {
      update: function (t) {
        for (var i = 0; i < els.length; i++) {
          var e = ease((t - 0.05 - i * 0.1) / 0.16);
          els[i][0].setAttribute("opacity", 0.85 * e);
          els[i][1].setAttribute("opacity", e);
          els[i][2].setAttribute("opacity", e);
        }
        note.setAttribute("opacity", ease((t - 0.75) / 0.2));
        ct.set(["+" + lerp(0, 15.2, ease((t - 0.05) / 0.2)).toFixed(1), "3 of 6", "27.5"]);
      }
    };
  });
})();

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
    TX(svg, 40, 54, "RoPE: rotate q and k by position", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Turn 'add a position vector' into an algebraic constraint - and rotation is the only solution.", { "font-size": 17, fill: C.sub });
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