/* aligning-books-movies-iccv2015 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/aligning-books-movies-iccv2015.js"></script>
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
  /* ---------- local scene helpers: card / line / arrow / barF ---------- */
  function card(parent, x, y, w, h, title, accent) {
    var grp = S("g", {}, parent);
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: "rgba(255,255,255,0.03)", stroke: C.line, "stroke-width": 1.5 }, grp);
    if (title) TX(grp, x + 20, y + 32, title, { "font-size": 16, "font-weight": 800, fill: accent || C.ink, "letter-spacing": "0.5" });
    return grp;
  }
  function line(parent, x, y, str, attrs) {
    return TX(parent, x, y, str, attrs || { "font-size": 15 });
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    var grp = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / L, uy = dy / L, px = -uy, py = ux;
    var ax = x2 - ux * 10, ay = y2 - uy * 10;
    S("polygon", {
      points: x2 + "," + y2 + " " + (ax + px * 5) + "," + (ay + py * 5) + " " + (ax - px * 5) + "," + (ay - py * 5),
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function barF(parent, x, y, w, label, value, max, color, unit) {
    var grp = S("g", {}, parent);
    if (label) TX(grp, x, y - 8, label, { "font-size": 14 });
    S("rect", { x: x, y: y, width: w, height: 20, rx: 6, fill: "rgba(255,255,255,0.05)", stroke: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: 20, rx: 6, fill: color }, grp);
    var vt = TX(grp, x + w + 12, y + 15, "", { "font-size": 15, "font-weight": 700, fill: color });
    function __set(t) {
      var v = value * clamp(t, 0, 1);
      fill.setAttribute("width", Math.max(0, w * v / max));
      if (unit === "%") vt.textContent = Math.round(v) + "%";
      else if (unit === "") vt.textContent = "";
      else if (unit) vt.textContent = v.toFixed(1) + unit;
      else vt.textContent = v.toFixed(2);
    }
    return { g: grp, __set: __set, tx: vt };
  }
  function mkbar(parent, x, y, w, value, color, max) {
    var m = max || 100;
    S("rect", { x: x, y: y, width: w, height: 11, rx: 4, fill: "rgba(255,255,255,0.05)", stroke: C.line, "stroke-width": 0.75 }, parent);
    var fill = S("rect", { x: x, y: y, width: 0, height: 11, rx: 4, fill: color }, parent);
    var vt = TX(parent, x + w + 10, y + 10, "", { "font-size": 13, "font-weight": 700, fill: color });
    return {
      __set: function (t) {
        var v = value * clamp(t, 0, 1);
        fill.setAttribute("width", Math.max(0, w * v / m));
        vt.textContent = v.toFixed(2);
      }
    };
  }  function fade(t, d, sp) { return clamp((t - d) * (sp || 4), 0, 1); }

  /* ---- step 1: MovieBook dataset ---- */
  step("MovieBook pairs 11 movies with their books: 2,070 shot–sentence correspondences annotated over 90 hours. Text side: BookCorpus with 11,038 books.",
    "Aligning Books and Movies — MovieBook dataset",
    function (g) {
      var o = [];
      var c1 = card(g, 60, 120, 400, 280, "MOVIEBOOK · MOVIE SIDE", C.blue); o.push(c1);
      line(c1, 90, 190, "11 movie–book pairs", { "font-size": 15, fill: C.ink });
      line(c1, 90, 213, "(e.g. Harry Potter, The Hobbit, Gone Girl)", { "font-size": 13, fill: C.sub });
      line(c1, 90, 248, "19,985 shots · 16,909 subtitle sentences", { "font-size": 15, fill: C.ink });
      line(c1, 90, 283, "2,070 shot–sentence correspondences", { "font-size": 15, fill: C.ink });
      line(c1, 90, 306, "90 hours of annotation", { "font-size": 13, fill: C.sub });
      line(c1, 90, 341, "1,449 dialog + 621 visual matches", { "font-size": 15, fill: C.ink });
      line(c1, 90, 364, "each pair links a movie shot to a book span", { "font-size": 13, fill: C.sub });
      var c2 = card(g, 500, 120, 400, 280, "TEXT SIDE · BOOKCORPUS", C.teal); o.push(c2);
      line(c2, 530, 190, "11,038 books · 74,004,228 sentences", { "font-size": 15, fill: C.ink });
      line(c2, 530, 213, "984,846,357 words", { "font-size": 15, fill: C.ink });
      line(c2, 530, 248, "Unaligned: books are NOT paired with movies", { "font-size": 15, fill: C.ink });
      line(c2, 530, 268, "— alignment must be inferred, not given.", { "font-size": 13, fill: C.sub });
      line(c2, 530, 306, "Skip-thought vectors map sentences", { "font-size": 15, fill: C.ink });
      line(c2, 530, 329, "into a paraphrase-tolerant space.", { "font-size": 13, fill: C.sub });
      var c3 = card(g, 60, 412, 840, 70, "THE TASK", C.orange); o.push(c3);
      line(c3, 90, 465, "Match each movie shot + subtitle to a passage in the book — then retrieve, caption, and story-ify the movie.", { "font-size": 14, fill: C.ink });
      var up = function (t) { for (var i = 0; i < o.length; i++) o[i].setAttribute("opacity", fade(t, i * 0.09)); };
      return { update: up };
    });

  /* ---- step 2: nine noisy similarity measures ---- */
  step("Nine similarity measures score every shot–sentence pair: BLEU 1–5, tf-idf, skip-thought text, visual-semantic clip, and a temporal prior. All are noisy.",
    "Each shot–sentence pair gets an M = 9 similarity vector",
    function (g) {
      var o = [];
      var c1 = card(g, 60, 120, 400, 200, "TEXT–TEXT MEASURES", C.blue); o.push(c1);
      line(c1, 90, 190, "BLEU-1 … BLEU-5 (subtitle vs book)", { "font-size": 15, fill: C.ink });
      line(c1, 90, 220, "tf-idf cosine overlap", { "font-size": 15, fill: C.ink });
      line(c1, 90, 250, "skip-thought sentence embeddings", { "font-size": 15, fill: C.ink });
      line(c1, 90, 280, "trained on BookCorpus — paraphrase-tolerant", { "font-size": 13, fill: C.sub });
      var c2 = card(g, 500, 120, 400, 200, "CROSS-MODAL + PRIOR", C.purple); o.push(c2);
      line(c2, 530, 190, "visual-semantic embedding (image vs text)", { "font-size": 15, fill: C.ink });
      line(c2, 530, 220, "temporal prior (movie time vs page order)", { "font-size": 15, fill: C.ink });
      line(c2, 530, 250, "shot frames + subtitle context pooled", { "font-size": 15, fill: C.ink });
      line(c2, 530, 280, "a single frame is weak; context helps", { "font-size": 13, fill: C.sub });
      var c3 = card(g, 60, 345, 840, 130, "WHY NOT JUST ONE?", C.red); o.push(c3);
      line(c3, 90, 410, "BLEU misses paraphrase · tf-idf misses synonyms · embeddings miss visual events.", { "font-size": 14, fill: C.sub });
      line(c3, 90, 440, "Stack all nine into a tensor and let a CNN learn WHICH measures to trust together.", { "font-size": 14, fill: C.ink });
      var up = function (t) { for (var i = 0; i < o.length; i++) o[i].setAttribute("opacity", fade(t, i * 0.09)); };
      return { update: up };
    });

  /* ---- step 3: context CNN + CRF ---- */
  step("A 3-layer CNN fuses the 9-measure tensor over local context, then a chain CRF enforces timeline consistency: movie time and book page order must advance together.",
    "CNN inference 0.2 min/movie · CRF inference 5 min · training 5 h",
    function (g) {
      var o = [];
      var c1 = card(g, 60, 120, 400, 230, "CONTEXT CNN · 3 LAYERS", C.teal); o.push(c1);
      line(c1, 90, 190, "Input: 9 measures × neighborhood of shots", { "font-size": 15, fill: C.ink });
      line(c1, 90, 220, "conv → conv → conv → sigmoid", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      line(c1, 90, 250, "learns WHICH noisy measures to trust", { "font-size": 14, fill: C.sub });
      line(c1, 90, 278, "and how much context each needs", { "font-size": 14, fill: C.sub });
      line(c1, 90, 308, "3 layers beat 1: recall 66.77 vs 52.66", { "font-size": 14, fill: C.ink });
      var c2 = card(g, 500, 120, 400, 230, "CHAIN CRF · TIMELINE", C.orange); o.push(c2);
      line(c2, 530, 190, "nodes = candidate passages, one per shot", { "font-size": 15, fill: C.ink });
      line(c2, 530, 220, "chain order = movie timeline", { "font-size": 15, fill: C.ink });
      line(c2, 530, 250, "pairwise potential penalizes order violations:", { "font-size": 14, fill: C.sub });
      line(c2, 530, 278, "(d_s − d_b)² / ((d_s − d_b)² + σ²)", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      line(c2, 530, 308, "a movie can't rewind its book", { "font-size": 14, fill: C.sub });
      var ag = S("g", {}, g); o.push(ag);
      arrow(ag, 460, 235, 500, 235, C.dim);
      line(ag, 462, 218, "scores", { "font-size": 13, fill: C.dim });
      var c3 = card(g, 60, 375, 840, 90, "APPLY TO A WHOLE NEW MOVIE", C.blue); o.push(c3);
      line(c3, 90, 435, "1,440 movies/day · 870 books/day — alignment scales beyond the 11 training pairs.", { "font-size": 14, fill: C.ink });
      var up = function (t) { for (var i = 0; i < o.length; i++) o[i].setAttribute("opacity", fade(t, i * 0.09)); };
      return { update: up };
    });

  /* ---- step 4: headline recall ladder ---- */
  step("Headline (Table 4, Mean rows): recall climbs 3.88 → 38.01 → 52.66 → 66.77 → 69.10 as each component is added — the CRF adds the last +2.33.",
    "Story-ification: retrieve, caption, and summarize the movie from the book",
    function (g) {
      var o = [];
      var rows = [
        ["Uniform prior", 3.88, C.grey],
        ["SVM (single measure)", 38.01, C.grey],
        ["1-layer CNN", 52.66, C.grey],
        ["3-layer CNN", 66.77, C.teal],
        ["CNN-3 + CRF (full)", 69.10, C.teal]
      ];
      var bx = 380, bw = 380, by = 130, bars = [];
      rows.forEach(function (r, i) {
        var y = by + i * 54;
        line(g, 60, y + 16, r[0], { "font-size": 14, fill: r[2] === C.teal ? C.ink : C.sub });
        var b = barF(g, bx, y, bw, "", r[1], 70, r[2], "");
        o.push(b.g);
        bars.push(b);
        o.push(TX(g, bx + 10, y + 15, r[1].toFixed(2), { "font-size": 14, "font-weight": 800, fill: r[2] === C.teal ? "#0e1217" : C.ink }));
      });
      o.push(line(g, 60, by + 5 * 54 + 2, "Recall @ N = 1 · bars scale 0–70 · all rows from Table 4 (Mean)", { "font-size": 12, fill: C.dim }));
      var c = card(g, 60, 420, 840, 70, "STORY-IFICATION", C.orange); o.push(c);
      line(c, 90, 470, "Movie + unrelated book → the book passage each shot shows: a story-like visual explanation.", { "font-size": 14, fill: C.ink });
      var up = function (t) {
        for (var i = 0; i < o.length; i++) o[i].setAttribute("opacity", fade(t, i * 0.06));
        var w = ease(t);
        for (var j = 0; j < bars.length; j++) bars[j].__set(w);
      };
      return { update: up };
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
    TX(svg, 40, 54, "Aligning Books and Movies", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Movie-to-book alignment: skip-thought, a context CNN, and a CRF", { "font-size": 17, fill: C.sub });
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