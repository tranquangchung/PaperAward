/* Perplexity — animated foundations explainer.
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



  /* ============ scene 1 — probabilities become bits ============ */
  step("Toy model on 5 tokens: conditional probabilities 1/2, 1/2, 1/4, 1/8, 1/8 cost 1, 1, 2, 3, 3 bits.",
    "the bit row is the per-token cross-entropy; its mean is what we exponentiate next",
    function (g) {
      TX(g, 40, 118, "Each token's surprise is -log2 p; the model's cost is the average of these.", { "font-size": 16 });
      var vals = ["0.50", "0.50", "0.25", "0.125", "0.125"];
      var bits = ["1", "1", "2", "3", "3"];
      TX(g, 40, 172, "p", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(g, 40, 242, "bits", { "font-size": 15, "font-weight": 700, fill: C.orange });
      var pchips = [], bchips = [];
      for (var i = 0; i < 5; i++) {
        var x = 110 + i * 155;
        var gp = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 150, width: 110, height: 34, rx: 8, fill: "#141b22", stroke: C.teal, "stroke-width": 2 }, gp);
        TX(gp, x + 55, 173, vals[i], { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
        pchips.push(gp);
        var gb = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 220, width: 110, height: 34, rx: 8, fill: "#141b22", stroke: C.orange, "stroke-width": 2 }, gb);
        TX(gb, x + 55, 243, bits[i], { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.orange });
        bchips.push(gb);
      }
      var sum1 = TX(g, 110, 300, "10 bits over 5 tokens", { "font-size": 15, fill: C.sub, opacity: 0 });
      var sum2 = TX(g, 110, 330, "mean = 2 bits per token  (this is the cross-entropy)", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 });
      var note = TX(g, 40, 372, "Costs add along the sequence; the average per token is what makes length irrelevant.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "tokens", c: C.blue, x: 260 },
        { label: "total bits", c: C.orange, x: 500 },
        { label: "bits per token", c: C.teal, x: 740 }
      ]);
      cnt.set(["5", "10", "2"]);
      return {
        update: function (t) {
          pchips.forEach(function (gp, i) { gp.setAttribute("opacity", ease(clamp((t * 2 - i * 0.12) * 3, 0, 1)).toFixed(2)); });
          bchips.forEach(function (gp, i) { gp.setAttribute("opacity", ease(clamp((t - 0.3 - i * 0.1) * 3, 0, 1)).toFixed(2)); });
          sum1.setAttribute("opacity", ease(clamp((t - 0.66) * 4, 0, 1)).toFixed(2));
          sum2.setAttribute("opacity", ease(clamp((t - 0.74) * 4, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.84) * 5, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 2 — exponentiate: the branching factor ============ */
  step("Mean 2 bits per token means PPL = 2^2 = 4: at each step the model is as unsure as a uniform 4-way choice.",
    "perplexity = effective branching factor of the model's next-token choice",
    function (g) {
      TX(g, 40, 118, "Bits double the choice space: 1 bit = 2 ways, 2 bits = 4 ways, 3 bits = 8 ways.", { "font-size": 16 });
      var lad = [
        { y: 170, s: "1 bit  ->  2 ways", c: C.dim, on: false },
        { y: 214, s: "2 bits  ->  4 ways", c: C.teal, on: true },
        { y: 258, s: "3 bits  ->  8 ways", c: C.dim, on: false }
      ];
      var rows = [];
      lad.forEach(function (r) {
        var gr = S("g", { opacity: 0 }, g);
        TX(gr, 80, r.y, r.s, { "font-size": 17, "font-weight": r.on ? 800 : 600, fill: r.c });
        rows.push(gr);
      });
      var big = TX(g, 80, 320, "PPL = 2^2 = 4", { "font-size": 26, "font-weight": 800, fill: C.teal, opacity: 0 });
      var fan = S("g", { opacity: 0 }, g);
      var ends = [[760, 150], [780, 195], [780, 240], [760, 285]];
      S("circle", { cx: 600, cy: 217, r: 7, fill: C.purple }, fan);
      ends.forEach(function (e) {
        S("line", { x1: 608, y1: 217, x2: e[0] - 12, y2: e[1], stroke: C.teal, "stroke-width": 2 }, fan);
        S("path", { d: "M " + (e[0] - 14) + " " + (e[1] - 5) + " L " + (e[0] - 2) + " " + e[1] + " L " + (e[0] - 14) + " " + (e[1] + 5) + " Z", fill: C.teal }, fan);
      });
      TX(fan, 690, 320, "uniform 4-way choice", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      var note = TX(g, 40, 372, "A uniform model over V words has PPL = V; smaller means the model narrows the choice.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "bits per token", c: C.orange, x: 260 },
        { label: "PPL = 2^bits", c: C.teal, x: 500 },
        { label: "if it were 3 bits", c: C.dim, x: 740 }
      ]);
      cnt.set(["2", "4", "8"]);
      return {
        update: function (t) {
          rows.forEach(function (gr, i) { gr.setAttribute("opacity", ease(clamp((t * 2 - i * 0.15) * 3, 0, 1)).toFixed(2)); });
          big.setAttribute("opacity", ease(clamp((t - 0.45) * 4, 0, 1)).toFixed(2));
          fan.setAttribute("opacity", ease(clamp((t - 0.6) * 4, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.84) * 5, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 3 — per-token average: length is free ============ */
  step("Same model, two texts: 5 tokens cost 10 bits, 10 tokens cost 20 bits — both average 2 bits/token.",
    "the average is per token, so a longer test set never raises perplexity by itself",
    function (g) {
      TX(g, 40, 118, "Total bits grow with length, but the mean does not — perplexity stays 4 for both.", { "font-size": 16 });
      var pa = S("g", { opacity: 0 }, g);
      TX(pa, 80, 160, "text A — 5 tokens", { "font-size": 14, "font-weight": 700, fill: C.blue });
      for (var i = 0; i < 5; i++) S("rect", { x: 80 + i * 34, y: 172, width: 26, height: 26, rx: 5, fill: "#141b22", stroke: C.blue, "stroke-width": 2 }, pa);
      TX(pa, 80, 232, "10 bits / 5 tokens = 2 bits", { "font-size": 14, fill: C.sub });
      TX(pa, 80, 262, "PPL = 4", { "font-size": 18, "font-weight": 800, fill: C.teal });
      var pb = S("g", { opacity: 0 }, g);
      TX(pb, 480, 160, "text B — 10 tokens", { "font-size": 14, "font-weight": 700, fill: C.purple });
      for (var j = 0; j < 10; j++) S("rect", { x: 480 + j * 34, y: 172, width: 26, height: 26, rx: 5, fill: "#141b22", stroke: C.purple, "stroke-width": 2 }, pb);
      TX(pb, 480, 232, "20 bits / 10 tokens = 2 bits", { "font-size": 14, fill: C.sub });
      TX(pb, 480, 262, "PPL = 4", { "font-size": 18, "font-weight": 800, fill: C.teal });
      var eq = TX(g, 300, 320, "same average -> same number", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      var note = TX(g, 40, 372, "That is why perplexities are comparable across texts only with the same tokenizer and test set.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "bits, text A", c: C.blue, x: 260 },
        { label: "bits, text B", c: C.purple, x: 500 },
        { label: "PPL, both", c: C.teal, x: 740 }
      ]);
      cnt.set(["10", "20", "4"]);
      return {
        update: function (t) {
          pa.setAttribute("opacity", ease(clamp(t * 3, 0, 1)).toFixed(2));
          pb.setAttribute("opacity", ease(clamp((t - 0.3) * 3, 0, 1)).toFixed(2));
          eq.setAttribute("opacity", ease(clamp((t - 0.62) * 4, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.82) * 5, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 4 — entropy plus KL: where the number comes from ============ */
  step("Cross-entropy 1.0 bit = data entropy 0.469 bits + model error (KL) 0.531 bits; exponentiated they multiply.",
    "training can only shrink the orange KL part — the teal floor belongs to the data",
    function (g) {
      TX(g, 40, 118, "A stack of the two pieces of cross-entropy, and what each contributes to perplexity.", { "font-size": 16 });
      var w1 = 169, w2 = 191;
      var s1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 100, y: 170, width: w1, height: 44, fill: C.teal, "fill-opacity": 0.75 }, s1);
      TX(s1, 100 + w1 / 2, 198, "H(data) 0.469", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: "#0e1217" });
      var s2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 100 + w1, y: 170, width: w2, height: 44, fill: C.orange, "fill-opacity": 0.8 }, s2);
      TX(s2, 100 + w1 + w2 / 2, 198, "KL 0.531", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: "#0e1217" });
      TX(g, 100, 246, "cross-entropy = 1.0 bit", { "font-size": 14, fill: C.sub });
      var mul = S("g", { opacity: 0 }, g);
      TX(mul, 560, 190, "PPL_data = 2^0.469 = 1.38", { "font-size": 15, fill: C.teal });
      TX(mul, 560, 222, "PPL_KL factor = 2^0.531 = 1.45", { "font-size": 15, fill: C.orange });
      TX(mul, 560, 262, "PPL = 1.38 x 1.45 = 2.0", { "font-size": 19, "font-weight": 800, fill: C.ink });
      var note = TX(g, 40, 372, "Best possible PPL on this data is 1.38; every extra bit of KL multiplies your perplexity.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "data entropy (bits)", c: C.teal, x: 260 },
        { label: "KL error (bits)", c: C.orange, x: 500 },
        { label: "PPL = 2^1.0", c: C.ink, x: 740 }
      ]);
      cnt.set(["0.469", "0.531", "2.0"]);
      return {
        update: function (t) {
          s1.setAttribute("opacity", ease(clamp(t * 3, 0, 1)).toFixed(2));
          s2.setAttribute("opacity", ease(clamp((t - 0.3) * 3, 0, 1)).toFixed(2));
          mul.setAttribute("opacity", ease(clamp((t - 0.55) * 4, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.82) * 5, 0, 1)).toFixed(2));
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
    TX(svg, 40, 54, "Perplexity", { "font-size": 21, fill: C.ink, "font-weight": 700 });
    TX(svg, 40, 84, "Average the per-token log-loss, then exponentiate — one number for the whole model.", { "font-size": 14, fill: C.sub });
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
