/* vggt-cvpr2025 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/vggt-cvpr2025.js"></script>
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

  /* ---- scene 1: problem - monolithic datasets, no benchmark ---- */
  step("Before DataComp, every team baked its curation choices into one fixed dataset release.",
    "WIT: 400M pairs (OpenAI); LAION-2B: 2B pairs - curation itself was never benchmarked.",
    function (g) {
      var o = [], i;
      var c1 = card(g, 40, 110, 430, 300, "TODAY - MONOLITHIC RELEASES", C.orange);
      o.push(c1);
      var rows1 = [["WIT", "400M pairs - OpenAI-curated"], ["LAION-2B", "2B pairs - community crawl"], ["the choices", "curation hidden inside the release"]];
      for (i = 0; i < 3; i++) {
        var r1 = S("g", {}, g);
        TX(r1, 64, 175 + i * 62, rows1[i][0], { "font-size": 16, "font-weight": 700, fill: C.orange });
        TX(r1, 64, 199 + i * 62, rows1[i][1], { "font-size": 15, fill: C.sub });
        o.push(r1);
      }
      var c2 = card(g, 500, 110, 420, 300, "MISSING - NO BENCHMARK", C.ink);
      o.push(c2);
      var rows2 = ["better data helps - known", "but code + compute differ per team", "no controlled comparison existed"];
      for (i = 0; i < 3; i++) {
        var r2 = S("g", {}, g);
        TX(r2, 524, 185 + i * 52, "- " + rows2[i], { "font-size": 15, fill: C.ink });
        o.push(r2);
      }
      var note = TX(g, 40, 452, "DataComp inverts the benchmark: freeze model + compute, compete on data.", { "font-size": 17, "font-weight": 700, fill: C.teal });
      o.push(note);
      var up = function (t) {
        var j;
        for (j = 0; j < o.length; j++) o[j].setAttribute("opacity", fade(t, j * 0.07));
      };
      return { update: up };
    });

  /* ---- scene 2: benchmark design - fixed recipe, two tracks, four scales ---- */
  step("Participants pick one of four scales and design data in two tracks; training code and compute stay fixed.",
    "Scales: 12.8M / 128M / 1.28B / 12.8B pairs; every model is evaluated on 38 zero-shot tasks.",
    function (g) {
      var o = [], i;
      var c1 = card(g, 40, 110, 430, 330, "FIXED RECIPE FOR EVERYONE", C.blue);
      o.push(c1);
      var rA = ["same CLIP code + hyperparameters", "same compute budget per scale", "ViT-B/32 up to ViT-L/14", "eval: 38 zero-shot downstream tasks"];
      for (i = 0; i < 4; i++) {
        var ra = S("g", {}, g);
        TX(ra, 64, 172 + i * 56, "- " + rA[i], { "font-size": 15, fill: C.ink });
        o.push(ra);
      }
      var c2 = card(g, 500, 110, 420, 330, "DESIGN SPACE", C.teal);
      o.push(c2);
      var t1 = S("g", {}, g);
      TX(t1, 524, 162, "TWO TRACKS", { "font-size": 14, "font-weight": 700, fill: C.sub });
      TX(t1, 524, 190, "Filtering: subset COMMONPOOL", { "font-size": 15, fill: C.ink });
      TX(t1, 524, 214, "BYOD: bring your own sources", { "font-size": 15, fill: C.ink });
      o.push(t1);
      TX(g, 524, 258, "FOUR SCALES (PAIRS)", { "font-size": 14, "font-weight": 700, fill: C.sub });
      var scales = [["small", "12.8M", 30], ["medium", "128M", 70], ["large", "1.28B", 140], ["xlarge", "12.8B", 240]];
      for (i = 0; i < 4; i++) {
        var rs = S("g", {}, g);
        TX(rs, 524, 291 + i * 38, scales[i][0], { "font-size": 14, fill: C.sub });
        S("rect", { x: 600, y: 278 + i * 38, width: scales[i][2], height: 14, rx: 4, fill: C.teal, opacity: 0.85 }, rs);
        TX(rs, 600 + scales[i][2] + 8, 291 + i * 38, scales[i][1], { "font-size": 14, "font-weight": 700, fill: C.ink });
        o.push(rs);
      }
      var up = function (t) {
        var j;
        for (j = 0; j < o.length; j++) o[j].setAttribute("opacity", fade(t, j * 0.06));
      };
      return { update: up };
    });

  /* ---- scene 3: COMMONPOOL funnel 88B -> 12.8B ---- */
  step("COMMONPOOL turns raw Common Crawl into a shared pool: download, filter toxicity, deduplicate.",
    "88B crawled pairs become the 12.8B-pair xlarge pool: ~19% cut by safety filters, ~3% by dedup.",
    function (g) {
      var o = [], i;
      var c1 = card(g, 40, 110, 880, 330, "COMMONPOOL PIPELINE (BILLIONS OF PAIRS)", C.blue);
      o.push(c1);
      var f = [
        ["crawled pairs from Common Crawl", 88, C.grey],
        ["after image download + filtering", 16.8, C.blue],
        ["after toxicity + NSFW filter (-19%)", 13.6, C.blue],
        ["after de-duplication (-3%)", 13.1, C.teal],
        ["final xlarge pool", 12.8, C.teal]
      ];
      var bars = [];
      for (i = 0; i < 5; i++) {
        bars.push(barF(g, 70, 165 + i * 52, 560, f[i][0], f[i][1], 88, f[i][2], " B"));
        o.push(bars[i].g);
      }
      var note = TX(g, 700, 200, "small scale uses", { "font-size": 14, fill: C.dim });
      var note2 = TX(g, 700, 222, "12.8M of the pool", { "font-size": 14, fill: C.dim });
      o.push(note, note2);
      var up = function (t) {
        var e = ease(t), j;
        for (i2 = 0; i2 < bars.length; i2++) bars[i2].__set(e);
        for (j = 0; j < o.length; j++) o[j].setAttribute("opacity", fade(t, j * 0.06));
      };
      var i2;
      return { update: up };
    });

  /* ---- scene 4: filtering wins at xlarge scale ---- */
  step("At the xlarge scale, filtering COMMONPOOL by CLIP score beats no filter by a wide margin.",
    "Table 3: no filter 0.723, CLIP-score (3.8B) 0.764, image+CLIP-score (1.4B) 0.792 ImageNet.",
    function (g) {
      var o = [], i;
      function rowbar(x, y, w, label, value, color, vtext) {
        var grp = S("g", {}, g);
        TX(grp, x, y - 8, label, { "font-size": 14 });
        S("rect", { x: x, y: y, width: w, height: 18, rx: 6, fill: "rgba(255,255,255,0.05)", stroke: C.line }, grp);
        var fill = S("rect", { x: x, y: y, width: 0, height: 18, rx: 6, fill: color }, grp);
        TX(grp, x + w + 12, y + 14, vtext, { "font-size": 15, "font-weight": 700, fill: color });
        function __set(t) { fill.setAttribute("width", Math.max(0, w * value * clamp(t, 0, 1) / 0.85)); }
        return { g: grp, __set: __set };
      }
      var c1 = card(g, 40, 110, 440, 330, "XLARGE - IMAGENET TOP-1", C.teal);
      o.push(c1);
      var rb = [
        rowbar(70, 175, 280, "no filter (12.8B)", 0.723, C.grey, "0.723"),
        rowbar(70, 245, 280, "CLIP score (3.8B)", 0.764, C.blue, "0.764"),
        rowbar(70, 315, 280, "image+CLIP score (1.4B)", 0.792, C.teal, "0.792")
      ];
      for (i = 0; i < 3; i++) o.push(rb[i].g);
      var d1 = TX(g, 70, 400, "avg over 38 tasks: 0.621 / 0.650 / 0.663", { "font-size": 14, fill: C.sub });
      o.push(d1);
      var c2 = card(g, 510, 110, 410, 330, "FIG. 2 - SWEET SPOT", C.orange);
      o.push(c2);
      var rB = ["random subsets: more is always better", "CLIP-score: an intermediate size peaks", "best xlarge winner: image+CLIP, 1.4B"];
      for (i = 0; i < 3; i++) {
        var r2 = S("g", {}, g);
        TX(r2, 534, 185 + i * 62, "- " + rB[i], { "font-size": 15, fill: C.ink });
        o.push(r2);
      }
      var up = function (t) {
        var e = ease(t), j;
        for (i = 0; i < 3; i++) rb[i].__set(e);
        for (j = 0; j < o.length; j++) o[j].setAttribute("opacity", fade(t, j * 0.06));
      };
      return { update: up };
    });

  /* ---- scene 5: headline - DataComp-1B wins Table 1 ---- */
  step("The winning dataset, DataComp-1B, trains a ViT-L/14 to 79.2% ImageNet with the same compute as WIT.",
    "Table 1: 79.2 vs 75.5 (OpenAI WIT) and 78.5 (ViT-g/14) - with 9x less compute.",
    function (g) {
      var o = [], i;
      var c1 = card(g, 40, 110, 470, 345, "IMAGENET ZERO-SHOT (TABLE 1)", C.teal);
      o.push(c1);
      var bars = [
        barF(g, 64, 170, 280, "LAION-400M", 72.8, 100, C.grey, " "),
        barF(g, 64, 228, 280, "LAION-2B (ViT-L/14)", 73.1, 100, C.grey, " "),
        barF(g, 64, 286, 280, "WIT (OpenAI, ViT-L/14)", 75.5, 100, C.orange, " "),
        barF(g, 64, 344, 280, "OpenCLIP ViT-g/14", 78.5, 100, C.blue, " "),
        barF(g, 64, 402, 280, "DataComp-1B (ViT-L/14)", 79.2, 100, C.teal, " ")
      ];
      for (i = 0; i < 5; i++) o.push(bars[i].g);
      var c2 = card(g, 540, 110, 380, 345, "WHY IT MATTERS", C.teal);
      o.push(c2);
      var rC = ["+3.7 pp over WIT at equal compute", "+6.1 pp over LAION-2B", "9x less compute than ViT-g/14", "dataset design gets a scoreboard"];
      for (i = 0; i < 4; i++) {
        var r3 = S("g", {}, g);
        TX(r3, 564, 180 + i * 56, "- " + rC[i], { "font-size": 15, fill: C.ink });
        o.push(r3);
      }
      var up = function (t) {
        var e = ease(t), j;
        for (i = 0; i < 5; i++) bars[i].__set(e);
        for (j = 0; j < o.length; j++) o[j].setAttribute("opacity", fade(t, j * 0.05));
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
    TX(svg, 40, 54, "DataComp: a benchmark for data curation", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Freeze the training recipe and compute; let dataset design compete", { "font-size": 17, fill: C.sub });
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