/* CLIP: name it, and it knows it — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/clip-icml2021.js"></script>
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

step("the dataset is the internet: 400M pairs", "500,000 search queries collected 400M (image, caption) pairs from the web", function (g) {
  var queries = ["\"surfing dog\"", "\"oil painting\"", "\"sunset beach\""], i;
  for (i = 0; i < 3; i++) {
    S("rect", { x: 100, y: 142 + i * 46, width: 190, height: 32, rx: 16, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
    TX(g, 122, 163 + i * 46, queries[i], { "font-size": 15, fill: C.sub });
  }
  TX(g, 195, 296, "500,000 queries total", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
  var ar = arrow(g, 316, 194, 66, C.dim);
  var caps = ["a dog rides a wave", "a painting of a harbor", "the sun sets over the sea"];
  var rows = [];
  for (i = 0; i < 3; i++) {
    var y = 138 + i * 50;
    var sq = S("rect", { x: 420, y: y, width: 30, height: 30, rx: 5, fill: C.blue, opacity: 0 }, g);
    var tx = TX(g, 464, y + 21, caps[i], { "font-size": 15, fill: C.ink, opacity: 0 });
    rows.push([sq, tx]);
  }
  var note = TX(g, 420, 300, "the web is the dataset - no one labels anything by hand", { "font-size": 15, fill: C.dim, opacity: 0 });
  var ct = makeCounters(g, [{ x: 180, c: C.orange, label: "(image, caption) pairs" }, { x: 480, c: C.blue, label: "search queries" }, { x: 780, c: C.teal, label: "curated labels used" }]);
  return {
    update: function (t) {
      ar.grow(ease((t - 0.05) / 0.25));
      for (i = 0; i < 3; i++) {
        var e = ease((t - 0.25 - i * 0.12) / 0.18);
        rows[i][0].setAttribute("opacity", e.toFixed(2));
        rows[i][1].setAttribute("opacity", e.toFixed(2));
      }
      note.setAttribute("opacity", ease((t - 0.7) / 0.2).toFixed(2));
      ct.set([t > 0.4 ? "400M" : "…", "500K", "0"]);
    }
  };
});
step("two encoders, one shared space", "ViT-L/14 image side + 12-layer text side, both L2-normalized", function (g) {
  var i;
  S("rect", { x: 90, y: 152, width: 230, height: 64, rx: 10, fill: "#131a22", stroke: C.blue, "stroke-width": 2 }, g);
  TX(g, 205, 178, "image encoder", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g, 205, 200, "ViT-L/14", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  S("rect", { x: 640, y: 152, width: 230, height: 64, rx: 10, fill: "#131a22", stroke: C.teal, "stroke-width": 2 }, g);
  TX(g, 755, 178, "text encoder", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g, 755, 200, "12 layers, 76 tokens", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  var cx = 480, cy = 226, R = 88;
  S("circle", { cx: cx, cy: cy, r: R, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
  var a1 = arrow(g, 330, 184, 52, C.dim);
  var a2 = arrow(g, 630, 184, 52, C.dim);
  a2.g.setAttribute("transform", "rotate(180 630 184)");
  var rnd = mulberry32(42), pts = [], lines = [], dots = [];
  for (i = 0; i < 12; i++) {
    var rr = Math.sqrt(rnd()) * (R - 16), th = rnd() * 6.283;
    pts.push([cx + rr * Math.cos(th), cy + rr * Math.sin(th)]);
  }
  for (i = 0; i < 5; i++) {
    lines.push(S("line", { x1: pts[i][0], y1: pts[i][1], x2: pts[i + 5][0], y2: pts[i + 5][1], stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g));
  }
  for (i = 0; i < 12; i++) {
    dots.push(S("circle", { cx: pts[i][0], cy: pts[i][1], r: 6, fill: i < 5 ? C.blue : C.teal, opacity: 0 }, g));
  }
  TX(g, cx, cy + R + 26, "matching pairs land next to each other", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
  var leg = TX(g, 90, 320, "blue: images | teal: captions | lines: true pairs", { "font-size": 14, fill: C.dim, opacity: 0 });
  var ct = makeCounters(g, [{ x: 180, c: C.blue, label: "encoders trained together" }, { x: 480, c: C.teal, label: "shared space" }, { x: 780, c: C.orange, label: "days on 256 V100s" }]);
  return {
    update: function (t) {
      a1.grow(ease((t - 0.05) / 0.2));
      a2.grow(ease((t - 0.05) / 0.2));
      for (i = 0; i < 12; i++) dots[i].setAttribute("opacity", ease((t - 0.15 - i * 0.04) / 0.1).toFixed(2));
      for (i = 0; i < 5; i++) lines[i].setAttribute("opacity", (0.8 * ease((t - 0.6 - i * 0.05) / 0.15)).toFixed(2));
      var lo = ease((t - 0.75) / 0.2).toFixed(2);
      leg.setAttribute("opacity", lo);
      ct.set(["2", "1", t > 0.8 ? "12" : "…"]);
    }
  };
});
step("every pairing competes - the true pair must win", "batch of 32,768 pairs scored both directions, learnable tau", function (g) {
  var x0 = 140, y0 = 146, p = 28, cs = 26, i, r, c;
  TX(g, 140, 134, "rows: images | cols: captions", { "font-size": 14, fill: C.dim });
  var diag = [], off = [];
  for (r = 0; r < 8; r++) for (c = 0; c < 8; c++) {
    if (r === c) diag.push(S("rect", { x: x0 + c * p, y: y0 + r * p, width: cs, height: cs, rx: 4, fill: C.teal, opacity: 0 }, g));
    else S("rect", { x: x0 + c * p, y: y0 + r * p, width: cs, height: cs, rx: 4, fill: C.line, opacity: 0.5 }, g);
  }
  S("rect", { x: 600, y: 150, width: 260, height: 130, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
  TX(g, 616, 180, "score = cosine / tau", { "font-size": 16, "font-weight": 700, fill: C.teal });
  TX(g, 616, 208, "tau: learned, init 0.07", { "font-size": 14, fill: C.sub });
  TX(g, 616, 232, "loss: symmetric", { "font-size": 14, fill: C.sub });
  TX(g, 616, 252, "cross-entropy", { "font-size": 14, fill: C.sub });
  var note = TX(g, 140, 392, "grid shows 8 of 32,768 - the true pair must beat 32,767 wrong ones", { "font-size": 15, fill: C.dim, opacity: 0 });
  var ct = makeCounters(g, [{ x: 180, c: C.teal, label: "pairs per batch" }, { x: 480, c: C.red, label: "wrong captions per image" }, { x: 780, c: C.orange, label: "tau at init" }]);
  return {
    update: function (t) {
      for (i = 0; i < 8; i++) diag[i].setAttribute("opacity", ease((t - 0.1 - i * 0.08) / 0.12).toFixed(2));
      note.setAttribute("opacity", ease((t - 0.7) / 0.2).toFixed(2));
      ct.set(["32,768", "32,767", "0.07"]);
    }
  };
});
step("at the start, the true pair barely wins (toy numbers)", "toy similarities; N = 32,768 and tau = 0.07 are the paper's real numbers", function (g) {
  var base = 330, data = [[303, "e^5.7 = 303", "true pair", "sim 0.4 (toy)"], [17.4, "e^2.9 = 17", "shuffle", "sim 0.2 (toy)"], [32766, "32,766 x 1", "zeros", "32,766 sims 0.0"]];
  var bars = [], vl = [], i;
  for (i = 0; i < 3; i++) {
    var x = 140 + i * 160;
    bars.push(S("rect", { x: x, y: base, width: 90, height: 0, rx: 4, fill: i === 0 ? C.teal : (i === 1 ? C.blue : C.line) }, g));
    vl.push(TX(g, x + 45, base - 10, data[i][1], { "font-size": 14, fill: i === 0 ? C.teal : C.sub, "text-anchor": "middle", opacity: 0 }));
    TX(g, x + 45, base + 22, data[i][2], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    TX(g, x + 45, base + 42, data[i][3], { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
  }
  S("line", { x1: 120, y1: base, x2: 600, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
  TX(g, 620, 176, "total = 303 + 17 + 32,766", { "font-size": 15, fill: C.sub });
  TX(g, 620, 202, "= 33,086", { "font-size": 15, fill: C.sub });
  var p1 = TX(g, 620, 238, "p(true) = 303 / 33,086", { "font-size": 15, fill: C.sub, opacity: 0 });
  var p2 = TX(g, 620, 264, "≈ 0.009", { "font-size": 19, "font-weight": 800, fill: C.blue, opacity: 0 });
  var l1 = TX(g, 620, 300, "loss = -log(0.009)", { "font-size": 15, fill: C.sub, opacity: 0 });
  var l2 = TX(g, 620, 326, "≈ 4.7", { "font-size": 19, "font-weight": 800, fill: C.orange, opacity: 0 });
  var note = TX(g, 140, 396, "log-scale bars - training raises the teal share", { "font-size": 15, fill: C.dim, opacity: 0 });
  var ct = makeCounters(g, [{ x: 180, c: C.teal, label: "true-pair weight (toy)" }, { x: 480, c: C.blue, label: "p(true) at init" }, { x: 780, c: C.orange, label: "starting loss" }]);
  return {
    update: function (t) {
      for (i = 0; i < 3; i++) {
        var e = ease((t - 0.08 - i * 0.13) / 0.3);
        var h = Math.log(Math.max(1.001, data[i][0])) / 2.303 * 45 * e;
        bars[i].setAttribute("y", (base - h).toFixed(1));
        bars[i].setAttribute("height", h.toFixed(1));
        vl[i].setAttribute("y", base - h - 10);
        vl[i].setAttribute("opacity", e > 0.9 ? "1" : "0");
      }
      p1.setAttribute("opacity", ease((t - 0.5) / 0.15).toFixed(2));
      p2.setAttribute("opacity", ease((t - 0.6) / 0.15).toFixed(2));
      l1.setAttribute("opacity", ease((t - 0.7) / 0.15).toFixed(2));
      l2.setAttribute("opacity", ease((t - 0.8) / 0.15).toFixed(2));
      note.setAttribute("opacity", ease((t - 0.85) / 0.15).toFixed(2));
      ct.set(["303", "0.009", t > 0.8 ? "4.7" : "…"]);
    }
  };
});
step("new task? just write the class names", "zero-shot: 'A photo of a {label}.' - 80 prompt templates ensembled", function (g) {
  var rows = [["ImageNet top-1", 76.2, 11.5], ["SUN397", 58.5, 23.0], ["aYahoo", 98.4, 72.4]];
  S("rect", { x: 300, y: 118, width: 13, height: 13, rx: 3, fill: C.teal }, g);
  TX(g, 320, 129, "CLIP zero-shot", { "font-size": 14, fill: C.sub });
  S("rect", { x: 470, y: 118, width: 13, height: 13, rx: 3, fill: C.dim }, g);
  TX(g, 490, 129, "previous zero-shot", { "font-size": 14, fill: C.sub });
  var bars = [], labs = [], i;
  for (i = 0; i < 3; i++) {
    var y = 152 + i * 56;
    TX(g, 280, y + 23, rows[i][0], { "font-size": 14, fill: C.sub, "text-anchor": "end" });
    var w1 = rows[i][1] / 100 * 330, w2 = rows[i][2] / 100 * 330;
    bars.push([S("rect", { x: 292, y: y, width: 0, height: 15, rx: 3, fill: C.teal }, g), w1, 0]);
    bars.push([S("rect", { x: 292, y: y + 19, width: 0, height: 15, rx: 3, fill: C.dim }, g), w2, 1]);
    labs.push([TX(g, 302, y + 12, rows[i][1].toFixed(1), { "font-size": 14, "font-weight": 700, fill: C.teal, opacity: 0 }), w1]);
    labs.push([TX(g, 302, y + 31, rows[i][2].toFixed(1), { "font-size": 14, fill: C.dim, opacity: 0 }), w2]);
  }
  var note = TX(g, 292, 380, "no task training - just prompts: 'A photo of a {label}.'", { "font-size": 15, fill: C.dim, opacity: 0 });
  var ct = makeCounters(g, [{ x: 180, c: C.teal, label: "ImageNet zero-shot" }, { x: 480, c: C.orange, label: "vs previous zero-shot" }, { x: 780, c: C.blue, label: "task examples used" }]);
  return {
    update: function (t) {
      for (i = 0; i < bars.length; i++) {
        var at = 0.08 + Math.floor(i / 2) * 0.16;
        var w = bars[i][1] * ease((t - at) / 0.22);
        bars[i][0].setAttribute("width", w.toFixed(1));
        labs[i][0].setAttribute("x", 292 + w + 8);
        labs[i][0].setAttribute("opacity", ease((t - at - 0.16) / 0.12).toFixed(2));
      }
      note.setAttribute("opacity", ease((t - 0.72) / 0.2).toFixed(2));
      ct.set(["76.2", "+64.7", "0"]);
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
    TX(svg, 40, 54, "CLIP: name it, and it knows it", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "400M image-caption pairs train one space for pictures and words - zero examples to classify.", { "font-size": 17, fill: C.sub });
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