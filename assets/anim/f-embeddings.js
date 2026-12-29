/* Embeddings — animated foundations explainer.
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



  /* ============ scene 1 — a table of learned rows ============ */
  step("The embedding layer is a lookup table: a token's id selects one row of learned numbers.",
    "embeddings are weights, not features you design",
    function (g) {
      TX(g, 40, 118, "Every token gets its own row in a big table of numbers — the layer just returns that row.", { "font-size": 16 });
      var tb = S("g", { opacity: 0 }, g);
      S("rect", { x: 80, y: 156, width: 330, height: 150, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5 }, tb);
      S("line", { x1: 80, y1: 190, x2: 410, y2: 190, stroke: C.line }, tb);
      TX(tb, 96, 181, "token", { "font-size": 13, fill: C.dim });
      TX(tb, 190, 181, "id", { "font-size": 13, fill: C.dim });
      TX(tb, 252, 181, "vector", { "font-size": 13, fill: C.dim });
      var rows = [["cat", "3", "[1.0, 0.0]"], ["dog", "7", "[0.9, 0.1]"], ["car", "42", "[0.0, 1.0]"]];
      for (var i = 0; i < rows.length; i++) {
        var y = 222 + i * 32;
        if (i === 0) S("rect", { x: 84, y: y - 18, width: 322, height: 27, rx: 6, fill: "#123f33", stroke: C.teal }, tb);
        TX(tb, 96, y + 2, rows[i][0], { "font-size": 15, "font-weight": i === 0 ? 700 : 400, fill: i === 0 ? C.teal : C.ink });
        TX(tb, 190, y + 2, rows[i][1], { "font-size": 15, fill: C.sub });
        TX(tb, 252, y + 2, rows[i][2], { "font-size": 15, fill: i === 0 ? C.teal : C.sub });
      }
      TX(tb, 80, 332, "3 rows shown — real vocabularies hold 50k-250k", { "font-size": 12.5, fill: C.dim });
      var rp = S("g", { opacity: 0 }, g);
      TX(rp, 480, 200, "cat → E[3] = [1.0, 0.0]", { "font-size": 19, "font-weight": 700, fill: C.teal });
      TX(rp, 480, 242, "no math here: one gather from memory", { "font-size": 15, fill: C.sub });
      TX(rp, 480, 270, "the rows are weights — gradients train them", { "font-size": 15, fill: C.sub });
      TX(rp, 480, 308, "what a row means appears only after training", { "font-size": 13, fill: C.dim });
      var note = TX(g, 40, 372, "An embedding is a learned lookup row — random rows carry no meaning at all.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "toy words", c: C.blue, x: 260 },
        { label: "dims per word", c: C.teal, x: 500 },
        { label: "one table", c: C.purple, x: 740 }
      ]);
      cnt.set(["3", "2", "1"]);
      return {
        update: function (t) {
          tb.setAttribute("opacity", ease(clamp(t * 2.5, 0, 1)).toFixed(2));
          rp.setAttribute("opacity", ease(clamp((t - 0.4) * 3, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.75) * 5, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 2 — the rows, plotted ============ */
  step("Plot the toy rows on two axes: cat and dog point almost the same way; car points elsewhere.",
    "meaning becomes geometry",
    function (g) {
      TX(g, 40, 118, "With only two numbers per word, the table can be drawn as arrows on a plane.", { "font-size": 16 });
      var pl = S("g", { opacity: 0 }, g);
      S("line", { x1: 150, y1: 330, x2: 500, y2: 330, stroke: C.line, "stroke-width": 1.5 }, pl);
      S("line", { x1: 170, y1: 350, x2: 170, y2: 170, stroke: C.line, "stroke-width": 1.5 }, pl);
      TX(pl, 468, 352, "axis 1", { "font-size": 12.5, fill: C.dim });
      TX(pl, 182, 182, "axis 2", { "font-size": 12.5, fill: C.dim });
      var O = { x: 170, y: 330 }, k = 140;
      var words = [
        { w: "cat", v: [1.0, 0.0], col: C.teal },
        { w: "dog", v: [0.9, 0.1], col: C.blue },
        { w: "car", v: [0.0, 1.0], col: C.purple }
      ];
      for (var i = 0; i < words.length; i++) {
        var wd = words[i];
        var ex = O.x + wd.v[0] * k, ey = O.y - wd.v[1] * k;
        S("line", { x1: O.x, y1: O.y, x2: ex, y2: ey, stroke: wd.col, "stroke-width": 3 }, pl);
        S("circle", { cx: ex, cy: ey, r: 5, fill: wd.col }, pl);
      }
      TX(pl, 318, 350, "cat [1.0, 0.0]", { "font-size": 13, "font-weight": 700, fill: C.teal });
      TX(pl, 298, 304, "dog [0.9, 0.1]", { "font-size": 13, "font-weight": 700, fill: C.blue });
      TX(pl, 186, 198, "car [0.0, 1.0]", { "font-size": 13, "font-weight": 700, fill: C.purple });
      var rp = S("g", { opacity: 0 }, g);
      TX(rp, 560, 200, "learned geometry:", { "font-size": 13, fill: C.dim });
      TX(rp, 560, 230, "pets share a direction", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(rp, 560, 256, "cat and dog nearly overlap", { "font-size": 13, fill: C.sub });
      TX(rp, 560, 290, "vehicles get their own corner", { "font-size": 15, "font-weight": 700, fill: C.purple });
      TX(rp, 560, 318, "real models: d = 50 to 3072 dims", { "font-size": 13, fill: C.dim });
      var note = TX(g, 40, 372, "Same recipe for items, users or pixels: give each symbol a row, train the geometry.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "word arrows", c: C.blue, x: 260 },
        { label: "axes", c: C.teal, x: 500 },
        { label: "one space", c: C.purple, x: 740 }
      ]);
      cnt.set(["3", "2", "1"]);
      return {
        update: function (t) {
          pl.setAttribute("opacity", ease(clamp(t * 2.5, 0, 1)).toFixed(2));
          rp.setAttribute("opacity", ease(clamp((t - 0.4) * 3, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.75) * 5, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 3 — cosine is the angle ============ */
  step("Cosine similarity reads the angle: 0.994 for cat-dog, exactly 0.000 for cat-car.",
    "same direction = same meaning",
    function (g) {
      TX(g, 40, 118, "cos(a, b) = dot / (|a| x |b|) — only direction counts, never vector size.", { "font-size": 16 });
      var pl = S("g", { opacity: 0 }, g);
      var O = { x: 170, y: 330 };
      S("line", { x1: 150, y1: 330, x2: 500, y2: 330, stroke: C.line, "stroke-width": 1.5 }, pl);
      S("line", { x1: 170, y1: 350, x2: 170, y2: 170, stroke: C.line, "stroke-width": 1.5 }, pl);
      S("line", { x1: O.x, y1: O.y, x2: 310, y2: 330, stroke: C.teal, "stroke-width": 3 }, pl);
      S("line", { x1: O.x, y1: O.y, x2: 296, y2: 316, stroke: C.blue, "stroke-width": 3 }, pl);
      S("line", { x1: O.x, y1: O.y, x2: 170, y2: 190, stroke: C.purple, "stroke-width": 3 }, pl);
      S("path", { d: "M 260 330 A 90 90 0 0 0 259.4 320.1", fill: "none", stroke: C.orange, "stroke-width": 2 }, pl);
      S("path", { d: "M 240 330 A 70 70 0 0 0 170 260", fill: "none", stroke: C.red, "stroke-width": 2 }, pl);
      S("path", { d: "M 184 330 L 184 316 L 170 316", fill: "none", stroke: C.red, "stroke-width": 1.5 }, pl);
      TX(pl, 244, 352, "6 deg", { "font-size": 12.5, "font-weight": 700, fill: C.orange });
      TX(pl, 196, 296, "90 deg", { "font-size": 12.5, "font-weight": 700, fill: C.red });
      TX(pl, 318, 350, "cat", { "font-size": 13, "font-weight": 700, fill: C.teal });
      TX(pl, 304, 310, "dog", { "font-size": 13, "font-weight": 700, fill: C.blue });
      TX(pl, 184, 196, "car", { "font-size": 13, "font-weight": 700, fill: C.purple });
      var rp = S("g", { opacity: 0 }, g);
      TX(rp, 540, 196, "cat vs dog:", { "font-size": 13, fill: C.dim });
      TX(rp, 540, 222, "0.9 / (1.00 x 0.91) = 0.994", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(rp, 540, 248, "almost the same direction", { "font-size": 13, fill: C.sub });
      TX(rp, 540, 284, "cat vs car:", { "font-size": 13, fill: C.dim });
      TX(rp, 540, 310, "0 / (1.00 x 1.00) = 0.000", { "font-size": 16, "font-weight": 700, fill: C.red });
      TX(rp, 540, 336, "perpendicular = unrelated", { "font-size": 13, fill: C.sub });
      var note = TX(g, 40, 372, "Only the angle matters: stretch a vector and its cosine stays the same.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "cos(cat, dog)", c: C.teal, x: 260 },
        { label: "cos(cat, car)", c: C.red, x: 500 },
        { label: "angle cat-car (deg)", c: C.orange, x: 740 }
      ]);
      cnt.set(["0.994", "0.000", "90"]);
      return {
        update: function (t) {
          pl.setAttribute("opacity", ease(clamp(t * 2.5, 0, 1)).toFixed(2));
          rp.setAttribute("opacity", ease(clamp((t - 0.4) * 3, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.75) * 5, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 4 — distance and nearest neighbour ============ */
  step("Euclidean distance: cat-dog is 0.141 apart, cat-car 1.414 — ten times farther. Search returns cat for dog.",
    "search = score every row, keep the best",
    function (g) {
      TX(g, 40, 118, "Close in angle also means close in distance — that is what semantic search exploits.", { "font-size": 16 });
      var pl = S("g", { opacity: 0 }, g);
      S("line", { x1: 130, y1: 330, x2: 440, y2: 330, stroke: C.line, "stroke-width": 1.5 }, pl);
      S("line", { x1: 150, y1: 350, x2: 150, y2: 180, stroke: C.line, "stroke-width": 1.5 }, pl);
      S("line", { x1: 270, y1: 330, x2: 150, y2: 210, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 5" }, pl);
      S("line", { x1: 270, y1: 330, x2: 258, y2: 318, stroke: C.teal, "stroke-width": 3 }, pl);
      S("circle", { cx: 270, cy: 330, r: 7, fill: C.teal }, pl);
      S("circle", { cx: 258, cy: 318, r: 7, fill: C.blue }, pl);
      S("circle", { cx: 150, cy: 210, r: 7, fill: C.purple }, pl);
      TX(pl, 282, 314, "0.141", { "font-size": 13, "font-weight": 700, fill: C.teal });
      TX(pl, 196, 260, "1.414", { "font-size": 13, "font-weight": 700, fill: C.red });
      TX(pl, 280, 352, "cat", { "font-size": 13, "font-weight": 700, fill: C.teal });
      TX(pl, 226, 306, "dog", { "font-size": 13, "font-weight": 700, fill: C.blue });
      TX(pl, 164, 206, "car", { "font-size": 13, "font-weight": 700, fill: C.purple });
      var rp = S("g", { opacity: 0 }, g);
      TX(rp, 520, 196, "query: \"dog\" — score every row:", { "font-size": 14, fill: C.sub });
      TX(rp, 520, 234, "cat", { "font-size": 14, fill: C.ink });
      S("rect", { x: 590, y: 220, width: 219, height: 18, rx: 4, fill: C.teal }, rp);
      TX(rp, 818, 234, "0.994", { "font-size": 14, "font-weight": 700, fill: C.teal });
      TX(rp, 520, 274, "car", { "font-size": 14, fill: C.ink });
      S("rect", { x: 590, y: 260, width: 24, height: 18, rx: 4, fill: C.grey }, rp);
      TX(rp, 624, 274, "0.110", { "font-size": 14, fill: C.sub });
      TX(rp, 520, 316, "search returns cat — the top score", { "font-size": 14, "font-weight": 700, fill: C.teal });
      var note = TX(g, 40, 372, "The same two numbers power semantic search, clustering and recommendation.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "cat to dog", c: C.teal, x: 260 },
        { label: "cat to car", c: C.red, x: 500 },
        { label: "nearest to dog", c: C.blue, x: 740 }
      ]);
      cnt.set(["0.141", "1.414", "cat"]);
      return {
        update: function (t) {
          pl.setAttribute("opacity", ease(clamp(t * 2.5, 0, 1)).toFixed(2));
          rp.setAttribute("opacity", ease(clamp((t - 0.4) * 3, 0, 1)).toFixed(2));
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
    TX(svg, 40, 54, "Embeddings: words become arrows", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A learned lookup table — training makes similar meanings point the same way.", { "font-size": 17, fill: C.sub });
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
