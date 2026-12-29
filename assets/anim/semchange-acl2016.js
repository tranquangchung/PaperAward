/* Diachronic semantic change (ACL 2016, P16-1141) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/semchange-acl2016.js"></script>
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
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
  };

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
  /* ---- scene 1: three attested shifts ---- */
  step("gay drifts from \"cheerful\" toward \"homosexual\" across the 20th century",
    "Semantic change, attested shift by shift",
    function (g) {
      TX(g, 480, 118, "Three attested shifts, 1900s \u2192 1990s",
        { "font-size": 26, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 480, 148, "SGNS vectors on Google Books \u2014 shifts the method must recover",
        { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var rows = [
        { w: "gay", old: "\u201ccheerful, frolicsome\u201d", now: "\u201chomosexual\u201d", col: C.red },
        { w: "broadcast", old: "\u201ccasting out seeds\u201d", now: "\u201ctransmitting signals\u201d", col: C.blue },
        { w: "awful", old: "\u201cfull of awe\u201d", now: "\u201cterrible, appalling\u201d", col: C.orange }
      ];
      var groups = [];
      rows.forEach(function (r, i) {
        var y = 210 + i * 62;
        var rg = S("g", { opacity: 0 }, g);
        groups.push(rg);
        TX(rg, 150, y, r.w, { "font-size": 22, fill: C.ink, "font-weight": 700 });
        TX(rg, 300, y, r.old, { "font-size": 17, fill: C.dim });
        var ag = S("g", {}, rg);
        arrow(ag, 500, y - 6, 560, y - 6, r.col);
        TX(rg, 585, y, r.now, { "font-size": 17, fill: r.col });
      });
      TX(g, 480, 408, "28 such shifts are documented \u2014 do embeddings recover them?",
        { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          groups.forEach(function (rg, i) { rg.setAttribute("opacity", clamp(e * 4 - i, 0, 1)); });
        }
      };
    });

  /* ---- scene 2: train three embeddings per decade ---- */
  step("PPMI, SVD and SGNS are trained separately on every decade",
    "Window 4, dimension 300 \u2014 one snapshot per decade",
    function (g) {
      TX(g, 480, 118, "Train three embeddings on every decade",
        { "font-size": 26, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var panels = [
        { x: 120, col: C.blue, name: "PPMI", glyph: "log PMI, clipped \u2265 0", sub: "sparse word\u00d7context matrix" },
        { x: 375, col: C.violet, name: "SVD", glyph: "w_i = (U\u03a3^\u03b3)_i", sub: "low-rank, regularized" },
        { x: 630, col: C.teal, name: "SGNS", glyph: "p(c|w) \u221d exp(w\u00b7c)", sub: "dense, negative sampling" }
      ];
      var pg = [];
      panels.forEach(function (p) {
        var q = S("g", { opacity: 0 }, g);
        pg.push(q);
        box(q, p.x, 165, 210, 150, p.col);
        TX(q, p.x + 105, 200, p.name, { "font-size": 20, fill: p.col, "text-anchor": "middle", "font-weight": 700 });
        TX(q, p.x + 105, 245, p.glyph, { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
        TX(q, p.x + 105, 285, p.sub, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      });
      var decades = [];
      for (var d = 0; d < 10; d++) {
        var dx = 128 + d * 72;
        var b = box(g, dx, 368, 60, 34, C.line);
        b.setAttribute("stroke", C.dim);
        var lt = TX(g, dx + 30, 390, (1900 + d * 10) + "s",
          { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        decades.push({ b: b, lt: lt, x: dx });
      }
      var scan = S("rect", { x: 120, y: 360, width: 4, height: 50, fill: C.orange, opacity: 0 }, g);
      TX(g, 480, 440, "Google Books 1900\u20131999, decade by decade",
        { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          pg.forEach(function (q, i) { q.setAttribute("opacity", clamp(e * 4 - i, 0, 1)); });
          var sx = lerp(120, 850, clamp((e - 0.3) / 0.7, 0, 1));
          scan.setAttribute("x", sx);
          scan.setAttribute("opacity", e > 0.3 ? 1 : 0);
          decades.forEach(function (dd) {
            var on = sx > dd.x + 30;
            dd.b.setAttribute("stroke", on ? C.orange : C.dim);
            dd.lt.setAttribute("fill", on ? C.ink : C.dim);
          });
        }
      };
    });

  /* ---- scene 3: Procrustes alignment ---- */
  step("Orthogonal Procrustes rotates each decade onto the next",
    "Q^T Q = I preserves cosine similarities",
    function (g) {
      TX(g, 480, 118, "Align the decades: orthogonal Procrustes",
        { "font-size": 26, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 480, 148, "Each decade's map may be rotated arbitrarily \u2014 rotate back before comparing",
        { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var offs = [[0, 0], [38, -14], [-30, 22], [16, 34], [-44, -26], [52, 18], [-12, -44],
        [28, -40], [-52, 8], [44, 42], [-24, 48], [8, -18], [60, -30], [-8, 30]];
      function cloud(cx, cy, col, parent) {
        offs.forEach(function (o) {
          S("circle", { cx: cx + o[0], cy: cy + o[1], r: 5, fill: col }, parent);
        });
      }
      var lg = S("g", {}, g);
      cloud(290, 275, C.blue, lg);
      cloud(670, 275, C.teal, g);
      TX(g, 290, 400, "decade t (rotated)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 670, 400, "decade t+1", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      var res = TX(g, 480, 190, "", { "font-size": 16, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 480, 435, "R_t = argmin ||W_t Q - W_{t+1}||_F over orthogonal Q - solved by SVD",
        { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          var ang = 38 * (1 - e);
          lg.setAttribute("transform", "rotate(" + ang + " 290 275)");
          res.textContent = "residual ||.||_F = " + (3.4 * (1 - e)).toFixed(2);
        }
      };
    });
  /* ---- scene 4: two change metrics ---- */
  step("Pairwise similarity trends and per-word displacement measure change",
    "Both need aligned vectors to be meaningful",
    function (g) {
      TX(g, 480, 118, "Two ways to measure change",
        { "font-size": 26, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      box(g, 90, 155, 370, 230, C.blue);
      TX(g, 110, 185, "Pairwise: similarity series", { "font-size": 17, fill: C.blue, "font-weight": 700 });
      S("line", { x1: 130, y1: 340, x2: 420, y2: 340, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 130, y1: 340, x2: 130, y2: 210, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 128, 358, "1900", { "font-size": 11.5, fill: C.dim });
      TX(g, 396, 358, "1990", { "font-size": 11.5, fill: C.dim });
      var pts = [[130, 330], [160, 322], [190, 326], [220, 310], [250, 300], [280, 288],
        [310, 268], [340, 258], [370, 240], [400, 228], [420, 222]];
      var segs = [];
      for (var i = 0; i < pts.length - 1; i++) {
        segs.push(S("line", {
          x1: pts[i][0], y1: pts[i][1], x2: pts[i + 1][0], y2: pts[i + 1][1],
          stroke: C.blue, "stroke-width": 2.4, opacity: 0
        }, g));
      }
      var rho = TX(g, 275, 205, "", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 275, 372, "gay \u2194 homosexual: Spearman \u03c1 > 0, p < 0.05",
        { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      box(g, 500, 155, 370, 230, C.teal);
      TX(g, 520, 185, "Per word: displacement", { "font-size": 17, fill: C.teal, "font-weight": 700 });
      S("circle", { cx: 570, cy: 280, r: 7, fill: C.blue }, g);
      TX(g, 570, 310, "w_t", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var w2 = S("circle", { cx: 780, cy: 280, r: 7, fill: C.teal, opacity: 0 }, g);
      var w2t = TX(g, 780, 310, "w_{t+1}", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var dg = S("g", { opacity: 0 }, g);
      arrow(dg, 585, 280, 765, 280, C.teal);
      var dlt = TX(g, 675, 262, "", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 685, 350, "\u0394(w) = cos-dist(w_t, w_{t+1}): rate of change",
        { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 425, "Similarity series test known hypotheses; displacement rates every word",
        { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          segs.forEach(function (s2, i) { s2.setAttribute("opacity", clamp(e * 12 - i, 0, 1)); });
          rho.textContent = e > 0.85 ? "similarity rising \u2191" : "";
          var f = clamp((e - 0.4) / 0.6, 0, 1);
          w2.setAttribute("opacity", f);
          w2t.setAttribute("opacity", f);
          dg.setAttribute("opacity", f);
          dlt.textContent = f > 0.5 ? "\u0394 = 0.41" : "";
        }
      };
    });

  /* ---- scene 5: benchmarks ---- */
  step("Benchmarks decide which family to trust: SVD detects, SGNS discovers",
    "Detection: 28 attested shifts \u00b7 Discovery: top-10 most changed, 1900s\u21921990s",
    function (g) {
      TX(g, 480, 112, "Benchmarks: no single winner",
        { "font-size": 26, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 250, 148, "Detection \u2014 % significant (COHA)",
        { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 710, 148, "Discovery \u2014 % genuine top-10",
        { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var base = 380, maxh = 170;
      function bars(cx, defs) {
        defs.forEach(function (d, i) {
          var x = cx - 105 + i * 75;
          var h = maxh * d.v / 100;
          var r = S("rect", { x: x, y: base, width: 46, height: 0, fill: d.col, rx: 3 }, g);
          var vt = TX(g, x + 23, base - h - 10, "", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
          TX(g, x + 23, base + 20, d.name, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
          d.r = r; d.vt = vt; d.h = h; d.base = base;
        });
      }
      var left = [
        { name: "PPMI", v: 88.0, col: C.orange },
        { name: "SVD", v: 96.0, col: C.violet },
        { name: "SGNS", v: 72.0, col: C.blue }
      ];
      var right = [
        { name: "SGNS", v: 70, col: C.teal },
        { name: "SVD", v: 40, col: C.violet },
        { name: "PPMI", v: 10, col: C.orange }
      ];
      bars(250, left);
      bars(710, right);
      S("line", { x1: 120, y1: base, x2: 380, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 580, y1: base, x2: 840, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 480, 440, "SVD: subtle shifts in small corpora \u00b7 SGNS: new shifts, readable spaces",
        { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });
      var all = left.concat(right);
      return {
        update: function (t) {
          var e = ease(t);
          all.forEach(function (d, i) {
            var f = clamp(e * 2 - i * 0.12, 0, 1);
            d.r.setAttribute("height", d.h * f);
            d.r.setAttribute("y", d.base - d.h * f);
            d.vt.setAttribute("opacity", f > 0.9 ? 1 : 0);
            d.vt.textContent = d.v;
          });
        }
      };
    });

  /* ---- scene 6: the two laws (headline) ---- */
  step("Frequent words drift slowly; polysemous words drift fast",
    "Hamilton, Leskovec & Jurafsky \u2014 ACL 2016",
    function (g) {
      TX(g, 480, 112, "Two statistical laws of semantic change",
        { "font-size": 26, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      box(g, 90, 150, 370, 210, C.blue);
      TX(g, 275, 182, "Law of conformity", { "font-size": 17, fill: C.blue, "font-weight": 700, "text-anchor": "middle" });
      S("line", { x1: 130, y1: 320, x2: 420, y2: 320, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 130, y1: 320, x2: 130, y2: 205, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 415, 338, "log f", { "font-size": 12, fill: C.dim });
      TX(g, 118, 200, "rate", { "font-size": 12, fill: C.dim });
      var dl = S("line", { x1: 150, y1: 225, x2: 400, y2: 300, stroke: C.blue, "stroke-width": 3, opacity: 0 }, g);
      TX(g, 275, 348, "\u0394 \u221d f^\u03b2f,  \u03b2f \u2208 [\u22121.26, \u22120.27]",
        { "font-size": 14.5, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      box(g, 500, 150, 370, 210, C.teal);
      TX(g, 685, 182, "Law of innovation", { "font-size": 17, fill: C.teal, "font-weight": 700, "text-anchor": "middle" });
      S("line", { x1: 540, y1: 320, x2: 830, y2: 320, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 540, y1: 320, x2: 540, y2: 205, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 825, 338, "log d", { "font-size": 12, fill: C.dim });
      TX(g, 528, 200, "rate", { "font-size": 12, fill: C.dim });
      var du = S("line", { x1: 560, y1: 305, x2: 810, y2: 222, stroke: C.teal, "stroke-width": 3, opacity: 0 }, g);
      TX(g, 685, 348, "\u0394 \u221d d^\u03b2d,  \u03b2d \u2208 [0.37, 0.77]",
        { "font-size": 14.5, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var cnt = makeCounters(g, [
        { x: 280, c: C.orange, label: "variance explained" },
        { x: 500, c: C.blue, label: "languages" },
        { x: 720, c: C.violet, label: "words analyzed" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          dl.setAttribute("opacity", clamp(e * 3 - 0.5, 0, 1));
          du.setAttribute("opacity", clamp(e * 3 - 0.5, 0, 1));
          cnt.set(e > 0.55 ? ["48\u201388%", "4", "10,000"] : ["", "", ""]);
        }
      };
    });  /* ============ mount ============ */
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
    TX(svg, 40, 54, "Semantic change: two laws of how words drift", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Diachronic word embeddings on six historical corpora reveal two power laws.",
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