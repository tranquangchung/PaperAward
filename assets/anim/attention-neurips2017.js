/* attention-neurips2017 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/attention-neurips2017.js"></script>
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

    /* ============ scene 1 — word by word vs all pairs ============ */
  step("The old way passed one memory word to the next — slow, and far words faded. Attention lets every pair talk at once.",
    "one long chain vs every pair at once — attention is just a matrix multiply",
    function (g) {
      var words = ["The", "cat", "sat", "on"];
      var i, j;
      TX(g, 80, 140, "RNN: word by word", { "font-size": 15, "font-weight": 700, fill: C.grey });
      var xs = [];
      for (i = 0; i < 4; i++) xs.push(100 + i * 100);
      for (i = 0; i < 4; i++) {
        S("rect", { x: xs[i], y: 165, width: 76, height: 40, rx: 8, fill: "#1a222c", stroke: C.line }, g);
        TX(g, xs[i] + 38, 191, words[i], { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
        if (i < 3) S("line", { x1: xs[i] + 80, y1: 185, x2: xs[i + 1] - 4, y2: 185, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, g);
      }
      TX(g, 100, 250, "memory hops every step", { "font-size": 14, fill: C.dim });
      TX(g, 100, 274, "far words fade · no parallelism", { "font-size": 14, fill: C.dim });
      TX(g, 560, 140, "ATTENTION: all pairs at once", { "font-size": 15, "font-weight": 700, fill: C.teal });
      var gx = 600, gy = 170, sp = 62;
      var lines = [];
      for (i = 0; i < 4; i++) {
        for (j = 0; j < 4; j++) {
          if (i === j) continue;
          var ln = S("line", { x1: gx + i * sp, y1: gy + i * sp + 20, x2: gx + j * sp + 20, y2: gy + j * sp, stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g);
          lines.push(ln);
        }
      }
      for (i = 0; i < 4; i++) {
        S("rect", { x: gx + i * sp, y: gy + i * sp, width: 76, height: 40, rx: 8, fill: "#152a24", stroke: C.teal }, g);
        TX(g, gx + i * sp + 38, gy + i * sp + 26, words[i], { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "word at a time (RNN)" },
        { x: 480, c: C.teal, label: "word pairs at once" },
        { x: 780, c: C.blue, label: "GPUs, 3.5 days" }
      ]);
      return {
        update: function (t) {
          ctr.set(["1", "n·n", "8"]);
          var n = lines.length + 1;
          for (var k = 0; k < lines.length; k++) lines[k].setAttribute("opacity", String(0.55 * clamp(t * n - k, 0, 1)));
        }
      };
    });

  /* ============ scene 2 — toy: the cat ============ */
  step("Toy numbers: while processing \u201ccat\u201d, each word scores its relevance to \u201ccat\u201d — 2, 1, 0. Softmax turns that into 67 / 24 / 9 percent.",
    "\u201ccat\u201d ends up mostly its own content, plus context — toy values 10, 1, 5 mix to 7.4",
    function (g) {
      var rows = [["The", 1, "2.7", 0.24, 1], ["cat", 2, "7.4", 0.67, 10], ["sat", 0, "1.0", 0.09, 5]];
      var i;
      TX(g, 80, 140, "query: \u201ccat\u201d  \u00b7  scores (toy)", { "font-size": 15, "font-weight": 700, fill: C.sub });
      for (i = 0; i < 3; i++) {
        var y = 168 + i * 56;
        TX(g, 80, y + 22, "\u201c" + rows[i][0] + "\u201d", { "font-size": 15, fill: C.sub });
        var w = rows[i][1] * 60;
        var bar = S("rect", { x: 210, y: y, width: Math.max(w, 3), height: 30, rx: 5, fill: rows[i][0] === "cat" ? C.teal : C.grey }, g);
        TX(g, 210 + Math.max(w, 3) + 10, y + 22, "q\u00b7k = " + rows[i][1], { "font-size": 14, fill: C.dim });
        TX(g, 470, y + 22, "e^" + rows[i][1] + " = " + rows[i][2], { "font-size": 14, fill: C.dim });
        TX(g, 610, y + 22, "\u2192 " + Math.round(rows[i][3] * 100) + "%", { "font-size": 15, "font-weight": 700, fill: rows[i][0] === "cat" ? C.teal : C.sub });
        TX(g, 720, y + 22, "value " + rows[i][4], { "font-size": 14, fill: C.dim });
      }
      S("rect", { x: 80, y: 342, width: 800, height: 52, rx: 10, fill: "#1a222c", stroke: C.line }, g);
      TX(g, 104, 375, "new cat = 0.67\u00b710 + 0.24\u00b71 + 0.09\u00b75 \u2248 7.4   (toy numbers)", { "font-size": 16, fill: C.ink });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "softmax sum" },
        { x: 480, c: C.teal, label: "weight on itself" },
        { x: 780, c: C.orange, label: "mixed vector (toy)" }
      ]);
      return { update: function (t) { ctr.set(["11.1", "67%", "7.4"]); } };
    });

  /* ============ scene 3 — scaled dot-product attention ============ */
  step("Scores come from one matrix multiply. Dividing by \u221a64 = 8 keeps softmax from saturating into dead 0/1 weights.",
    "weights = softmax(Q\u00b7K\u1d40 / 8) \u00b7 V — one GPU multiply, no recurrence, no convolution",
    function (g) {
      var cards = [["Q\u00b7K\u1d40", "scores", 90], ["\u00f7 \u221a64 = 8", "unscale", 280], ["softmax", "weights", 470], ["\u00b7 V", "mix values", 660]];
      var i;
      for (i = 0; i < 4; i++) {
        S("rect", { x: cards[i][2], y: 150, width: 160, height: 84, rx: 10, fill: "#1a222c", stroke: i === 1 ? C.orange : C.line }, g);
        TX(g, cards[i][2] + 80, 186, cards[i][0], { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(g, cards[i][2] + 80, 214, cards[i][1], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        if (i < 3) S("line", { x1: cards[i][2] + 164, y1: 192, x2: cards[i + 1][2] - 4, y2: 192, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, g);
      }
      TX(g, 90, 140, "scaled dot-product attention, one head (d_k = 64)", { "font-size": 14, fill: C.dim });
      S("rect", { x: 90, y: 270, width: 780, height: 120, rx: 10, fill: "#1a222c", stroke: C.purple }, g);
      TX(g, 114, 300, "why divide by 8?  (toy)", { "font-size": 15, "font-weight": 700, fill: C.purple });
      TX(g, 114, 326, "dot products of \u00b11 noise across 64 dims reach \u00b18 \u2014 softmax squashes to 0/1, gradients die", { "font-size": 15, fill: C.sub });
      TX(g, 114, 352, "dividing by \u221ad_k brings scores back to \u00b11, where softmax still moves", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "dims per head (d_k)" },
        { x: 480, c: C.orange, label: "divisor \u221ad_k" },
        { x: 780, c: C.blue, label: "recurrent layers" }
      ]);
      return { update: function (t) { ctr.set(["64", "8", "0"]); } };
    });

  /* ============ scene 4 — multi-head + block ============ */
  step("Eight heads ask eight questions in parallel on 64-dim slices; concat back to 512. The decoder masks future words with \u2212\u221e.",
    "each layer: attention, then a 512\u21922048\u2192512 feed-forward — residual + layer norm after each",
    function (g) {
      var i;
      TX(g, 80, 140, "512 dims \u2192 8 heads \u00d7 64 dims", { "font-size": 15, "font-weight": 700, fill: C.sub });
      var cols = [C.teal, C.blue, C.purple, C.orange, C.red, C.teal, C.blue, C.purple];
      for (i = 0; i < 8; i++) {
        S("rect", { x: 80 + i * 55, y: 158, width: 47, height: 26, rx: 4, fill: cols[i], opacity: 0.85 }, g);
        TX(g, 80 + i * 55 + 23, 206, "h" + (i + 1), { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      S("rect", { x: 560, y: 150, width: 170, height: 70, rx: 10, fill: "#1a222c", stroke: C.line }, g);
      TX(g, 645, 180, "concat \u00b7 project", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 645, 204, "back to 512", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 524, y1: 171, x2: 556, y2: 180, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, g);
      S("rect", { x: 80, y: 246, width: 800, height: 140, rx: 10, fill: "#1a222c", stroke: C.line }, g);
      TX(g, 104, 276, "one layer = attention + feed-forward, each with residual + layer norm", { "font-size": 15, "font-weight": 700, fill: C.sub });
      TX(g, 104, 304, "FFN: 512 \u2192 2048 \u2192 512, applied to each position alone", { "font-size": 15, fill: C.sub });
      TX(g, 104, 332, "decoder: masked self-attention hides future words (scores \u2192 \u2212\u221e)", { "font-size": 15, fill: C.sub });
      TX(g, 104, 360, "cross-attention lets every English word look at the whole French sentence", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "attention heads" },
        { x: 480, c: C.blue, label: "dims per head" },
        { x: 780, c: C.purple, label: "encoder = decoder layers" }
      ]);
      return { update: function (t) { ctr.set(["8", "64", "6 + 6"]); } };
    });

  /* ============ scene 5 — results ============ */
  step("WMT 2014 English\u2192German: the big Transformer scores 28.4 BLEU — a new record, trained in 3.5 days on 8 GPUs.",
    "and 41.8 BLEU English\u2192French, beating every prior ensemble — BLEU, higher is better",
    function (g) {
      var rows = [["GNMT + RL ensemble", 26.30, C.grey], ["ConvS2S ens. (best prior)", 26.36, C.grey], ["Transformer (base)", 27.3, C.blue], ["Transformer (big)", 28.4, C.teal]];
      var i;
      for (i = 0; i < rows.length; i++) {
        var y = 158 + i * 58;
        TX(g, 80, y + 22, rows[i][0], { "font-size": 15, fill: i === 3 ? C.ink : C.sub });
        var w = (rows[i][1] - 25) * 140;
        S("rect", { x: 330, y: y, width: w * 1.0, height: 32, rx: 5, fill: rows[i][2] }, g);
        TX(g, 330 + w + 12, y + 23, String(rows[i][1]), { "font-size": 16, "font-weight": 700, fill: i === 3 ? C.teal : C.sub });
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "En\u2192De BLEU (big)" },
        { x: 480, c: C.blue, label: "En\u2192Fr BLEU (big)" },
        { x: 780, c: C.orange, label: "training: 8 GPUs" }
      ]);
      return { update: function (t) { ctr.set(["28.4", "41.8", "3.5 days"]); } };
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
    TX(svg, 40, 54, "How attention reads all words at once", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Every word scores every other word, softmax keeps the top matches, then mixes values \u2014 all in parallel.", { "font-size": 17, fill: C.sub });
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