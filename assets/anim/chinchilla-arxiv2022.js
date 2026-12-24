/* Chinchilla: balance params and tokens — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/chinchilla-arxiv2022.js"></script>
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
  step("how much compute goes to size vs data? (toy)", "toy: loss = 2 + 4/\u221AN + 8/\u221AD with budget N + D = 100 (illustrative numbers)", function (g) {
    var eq = TX(g, 480, 152, "loss = 2 + 4/\u221AN + 8/\u221AD,   subject to N + D = 100  (toy)", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    function row(y, name, nParam, loss, col, hot) {
      TX(g, 110, y + 26, name, { "font-size": 16, fill: hot ? C.ink : C.sub, "font-weight": hot ? 700 : 400 });
      var wN = nParam / 100 * 400;
      var r1 = S("rect", { x: 300, y: y, width: wN, height: 44, rx: hot ? 8 : 8, fill: C.blue, opacity: 0 }, g);
      var r2 = S("rect", { x: 300 + wN, y: y, width: 400 - wN, height: 44, rx: 8, fill: C.orange, opacity: 0 });
      var t1 = TX(g, 300 + wN / 2, y + 28, "N = " + nParam, { "font-size": 15, "font-weight": 700, fill: "#0b1220", "text-anchor": "middle", opacity: 0 });
      var t2 = TX(g, 300 + wN + (400 - wN) / 2, y + 28, "D = " + (100 - nParam), { "font-size": 15, "font-weight": 700, fill: "#0b1220", "text-anchor": "middle", opacity: 0 });
      var lv = TX(g, 730, y + 30, "loss " + loss.toFixed(2), { "font-size": 20, "font-weight": 800, fill: col, opacity: 0 });
      return [r1, r2, t1, t2, lv];
    }
    var g2 = S("g", {}, g);
    var rA = row(196, "Kaplan-ish: big model", 80, 4.24, C.red, false);
    for (var i = 0; i < 5; i++) g.appendChild(rA[i]);
    var rB = row(296, "balanced split", 50, 3.70, C.teal, true);
    for (var i = 0; i < 5; i++) g.appendChild(rB[i]);
    var legend = TX(g, 300, 176, "blue = parameters (N)    orange = tokens (D)", { "font-size": 14, fill: C.dim, opacity: 0 });
    var note = TX(g, 480, 396, "the data term punishes imbalance harder - with inverse-power decay, the optimum sits near the middle", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var ct = makeCounters(g, [{ x: 180, c: C.ink, label: "toy compute budget" }, { x: 480, c: C.teal, label: "loss gained by balancing" }, { x: 780, c: C.blue, label: "optimal split (toy)" }]);
    return {
      update: function (t) {
        legend.setAttribute("opacity", ease(t / 0.15));
        eq.setAttribute("opacity", ease((t - 0.02) / 0.15));
        for (var i = 0; i < 5; i++) { var e = ease((t - 0.15 - i * 0) / 0.2); rA[i].setAttribute("opacity", i < 2 ? 0.85 * e : e); }
        for (var i = 0; i < 5; i++) { var e = ease((t - 0.45) / 0.2); rB[i].setAttribute("opacity", i < 2 ? 0.85 * e : e); }
        note.setAttribute("opacity", ease((t - 0.75) / 0.2));
        ct.set(["100", "-" + lerp(0, 0.54, ease((t - 0.5) / 0.2)).toFixed(2), "50 : 50"]);
      }
    };
  });

  step("three independent experiments, one answer", "different assumptions, different failure modes - agreement is what makes the correction credible", function (g) {
    var cards = [
      ["1", "training curves", ["fix model size,", "vary the token horizon -", "which N wins at each size?"], C.blue],
      ["2", "IsoFLOP profiles", ["fix the compute budget,", "trace loss valleys over", "9 budgets from 60e18 to 1e22"], C.orange],
      ["3", "parametric fit", ["pool 400+ runs, fit", "L = E + A/N^0.34", "+ B/D^0.28 by robust fit"], C.teal]
    ];
    var els = [];
    for (var i = 0; i < 3; i++) {
      var x = 100 + i * 265;
      var cb = S("rect", { x: x, y: 170, width: 240, height: 180, rx: 12, fill: "#151c25", stroke: C.line, opacity: 0 }, g);
      var nb = S("circle", { cx: x + 36, cy: 206, r: 18, fill: "none", stroke: cards[i][3], "stroke-width": 2, opacity: 0 }, g);
      var nt = TX(g, x + 36, 213, cards[i][0], { "font-size": 18, "font-weight": 800, fill: cards[i][3], "text-anchor": "middle", opacity: 0 });
      var ct2 = TX(g, x + 66, 213, cards[i][1], { "font-size": 16, "font-weight": 700, fill: C.ink, opacity: 0 });
      var lines = [];
      for (var j = 0; j < 3; j++) lines.push(TX(g, x + 20, 254 + j * 26, cards[i][2][j], { "font-size": 14, fill: C.sub, opacity: 0 }));
      els.push([cb, nb, nt, ct2].concat(lines));
    }
    var note = TX(g, 480, 396, "all three land on the same place: scale N and D together, ~50/50 in exponents", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var ct = makeCounters(g, [{ x: 180, c: C.ink, label: "independent approaches" }, { x: 480, c: C.orange, label: "IsoFLOP budgets traced" }, { x: 780, c: C.teal, label: "runs in the pooled fit" }]);
    return {
      update: function (t) {
        for (var i = 0; i < els.length; i++) {
          var e = ease((t - 0.08 - i * 0.18) / 0.16);
          for (var j = 0; j < els[i].length; j++) els[i][j].setAttribute("opacity", e);
        }
        note.setAttribute("opacity", ease((t - 0.72) / 0.2));
        ct.set(["3", "9", "400+"]);
      }
    };
  });
  step("hidden trap: one LR schedule for every run", "long runs judged with a short-run schedule look worse than they are - the 'optimum' slides left", function (g) {
    S("line", { x1: 140, y1: 150, x2: 140, y2: 360, stroke: C.line, "stroke-width": 1.5 }, g);
    S("line", { x1: 140, y1: 360, x2: 720, y2: 360, stroke: C.line, "stroke-width": 1.5 }, g);
    TX(g, 140, 384, "training horizon (tokens seen)  \u2192", { "font-size": 14, fill: C.dim });
    TX(g, 118, 160, "loss", { "font-size": 14, fill: C.dim, "text-anchor": "end", transform: "rotate(-90 118 160)" });
    var pFair = S("path", { d: "M 160 175 C 300 195, 430 265, 690 335", fill: "none", stroke: C.teal, "stroke-width": 3, opacity: 0 }, g);
    var pBias = S("path", { d: "M 160 175 C 280 240, 360 268, 460 285 C 540 299, 620 306, 690 312", fill: "none", stroke: C.red, "stroke-width": 3, "stroke-dasharray": "6 5", opacity: 0 }, g);
    var lFair = TX(g, 700, 340, "matched cosine per horizon", { "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 });
    var lBias = TX(g, 480, 262, "short schedule applied to long runs", { "font-size": 15, "font-weight": 700, fill: C.red, opacity: 0 });
    var dFair = S("circle", { cx: 640, cy: 322, r: 7, fill: C.teal, opacity: 0 }, g);
    var dBias = S("circle", { cx: 430, cy: 281, r: 7, fill: C.red, opacity: 0 }, g);
    var aFair = arrow(g, 640, 332, 26, C.teal, 2.5); aFair.g.setAttribute("transform", "rotate(90 640 332)");
    var aBias = arrow(g, 430, 291, 26, C.red, 2.5); aBias.g.setAttribute("transform", "rotate(90 430 291)");
    var tFair = TX(g, 640, 396 - 4, "true optimum", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var tBias = TX(g, 430, 404, "apparent optimum", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var note = TX(g, 480, 130, "fix: give every run its own schedule. Kaplan's 0.73 / 0.27 split shrinks toward 0.5 / 0.5", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var ct = makeCounters(g, [{ x: 180, c: C.red, label: "Kaplan N exponent (biased)" }, { x: 480, c: C.teal, label: "N exponent, matched schedules" }, { x: 780, c: C.ink, label: "fix" }]);
    return {
      update: function (t) {
        pBias.setAttribute("opacity", ease(t / 0.2));
        lBias.setAttribute("opacity", ease(t / 0.2));
        dBias.setAttribute("opacity", ease((t - 0.15) / 0.15));
        aBias.grow(ease((t - 0.2) / 0.15)); tBias.setAttribute("opacity", ease((t - 0.25) / 0.15));
        pFair.setAttribute("opacity", ease((t - 0.4) / 0.2));
        lFair.setAttribute("opacity", ease((t - 0.4) / 0.2));
        dFair.setAttribute("opacity", ease((t - 0.55) / 0.15));
        aFair.grow(ease((t - 0.6) / 0.15)); tFair.setAttribute("opacity", ease((t - 0.65) / 0.15));
        note.setAttribute("opacity", ease((t - 0.8) / 0.2));
        ct.set([lerp(0.73, 0.73, 1).toFixed(2), lerp(0.73, 0.50, ease((t - 0.4) / 0.4)).toFixed(2), t > 0.8 ? "fair" : "\u2026"]);
      }
    };
  });

  step("the prescription: ~20 tokens per parameter", "at Gopher's budget the fit says N ~ 67B, D ~ 1.5T - so they trained 70B on 1.4T instead of 280B on 300B", function (g) {
    TX(g, 110, 186, "tokens per parameter", { "font-size": 16, fill: C.sub });
    function bar(y, name, v, col, hot) {
      TX(g, 110, y + 24, name, { "font-size": 16, "font-weight": hot ? 700 : 400, fill: hot ? C.ink : C.sub });
      var w = v * 13;
      var r = S("rect", { x: 420, y: y, width: w, height: 36, rx: 8, fill: col, opacity: 0 }, g);
      var vt = TX(g, 420 + w + 12, y + 25, "~" + v, { "font-size": 18, "font-weight": 800, fill: col, opacity: 0 });
      return [r, vt];
    }
    var gA = bar(216, "Kaplan recipe (Gopher)", 1, C.dim, false);
    var gB = bar(286, "Chinchilla prescription", 20, C.teal, true);
    var pred = TX(g, 480, 372, "predicted at 5.76e23 FLOPs: N ~ 67B, D ~ 1.5T   \u2192   trained: 70B / 1.4T", { "font-size": 16, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
    var ct = makeCounters(g, [{ x: 180, c: C.blue, label: "Chinchilla parameters" }, { x: 480, c: C.orange, label: "training tokens" }, { x: 780, c: C.teal, label: "tokens per parameter" }]);
    return {
      update: function (t) {
        var eA = ease((t - 0.08) / 0.18); gA[0].setAttribute("opacity", 0.8 * eA); gA[1].setAttribute("opacity", eA);
        var eB = ease((t - 0.3) / 0.25); gB[0].setAttribute("opacity", 0.9 * eB); gB[1].setAttribute("opacity", eB);
        gB[0].setAttribute("width", 260 * eB);
        gB[1].setAttribute("x", 420 + 260 * eB + 12);
        pred.setAttribute("opacity", ease((t - 0.62) / 0.2));
        ct.set([lerp(0, 70, ease((t - 0.3) / 0.3)).toFixed(0) + "B", lerp(0, 1.4, ease((t - 0.3) / 0.3)).toFixed(1) + "T", "20 : 1"]);
      }
    };
  });

  step("result: 70B beats 280B with 1/4 the parameters", "Chinchilla trained on 1.4T tokens - data was the bottleneck, not model size (MMLU 5-shot)", function (g) {
    var rows = [["GPT-3 (175B)", 43.9, C.dim], ["Gopher (280B)", 60.0, C.blue], ["Chinchilla (70B)", 67.6, C.teal]];
    var bars = [];
    for (var i = 0; i < 3; i++) {
      var y = 190 + i * 64;
      TX(g, 258, y + 27, rows[i][0], { "font-size": 15, fill: i === 2 ? C.ink : C.sub, "font-weight": i === 2 ? 700 : 400, "text-anchor": "end" });
      var w = rows[i][1] / 80 * 380;
      var r = S("rect", { x: 274, y: y, width: w, height: 40, rx: 8, fill: rows[i][2], opacity: 0 }, g);
      var vt = TX(g, 274 + w + 12, y + 27, rows[i][1].toFixed(1), { "font-size": 19, "font-weight": 800, fill: rows[i][2], opacity: 0 });
      bars.push([r, vt, w, i]);
    }
    var bd = S("rect", { x: 660, y: 150, width: 210, height: 118, rx: 10, fill: "#151c25", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g);
    var b1 = TX(g, 765, 180, "WikiText ppl", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var b2 = TX(g, 765, 212, "7.16 vs 7.75", { "font-size": 18, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var b3 = TX(g, 765, 244, "lower is better", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var note = TX(g, 274, 396, "same compute as Gopher: 4x fewer params, 4x+ more tokens, better nearly everywhere", { "font-size": 15, fill: C.dim, opacity: 0 });
    var ct = makeCounters(g, [{ x: 180, c: C.teal, label: "Chinchilla MMLU 5-shot" }, { x: 480, c: C.ink, label: "WikiText-103 ppl" }, { x: 780, c: C.orange, label: "params: 70B vs 280B" }]);
    return {
      update: function (t) {
        for (var i = 0; i < bars.length; i++) {
          var e = ease((t - 0.08 - i * 0.14) / 0.22);
          bars[i][0].setAttribute("opacity", i === 2 ? 0.95 * e : 0.6 * e);
          bars[i][0].setAttribute("width", bars[i][2] * e);
          bars[i][1].setAttribute("opacity", e);
          bars[i][1].setAttribute("x", 274 + bars[i][2] * e + 12);
        }
        var eb = ease((t - 0.55) / 0.2);
        bd.setAttribute("opacity", eb); b1.setAttribute("opacity", eb); b2.setAttribute("opacity", eb); b3.setAttribute("opacity", eb);
        note.setAttribute("opacity", ease((t - 0.78) / 0.2));
        ct.set([lerp(43.9, 67.6, ease(t / 0.5)).toFixed(1), "7.16", "\u00BC\u00D7"]);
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
    TX(svg, 40, 54, "Chinchilla: balance params and tokens", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Kaplan said grow the model 3x faster than the data. Three experiments later, that was wrong.", { "font-size": 17, fill: C.sub });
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