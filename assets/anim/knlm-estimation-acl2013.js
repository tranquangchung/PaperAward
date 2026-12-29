/* KenLM (ACL 2013, P13-2121) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/knlm-estimation-acl2013.js"></script>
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
  /* ================= 1. two dead ends in 2013 ================= */
  step("Two dead ends in 2013", "Unpruned Kneser-Ney was reachable only with a cluster or by pruning", function (g) {
    box(g, 40, 104, 430, 296, C.red);
    TX(g, 64, 142, "MapReduce (Brants 2007, Google)", { "font-size": 18, fill: C.ink, "font-weight": 700 });
    var ml = [
      "5 chained jobs, 3 network copies each",
      "400 machines x 2 days",
      "31B words - counts had to be pruned",
      "unpruned KN: out of reach for one lab"
    ];
    var mls = ml.map(function (s, i) {
      return TX(g, 64, 186 + i * 36, s, { "font-size": 15 });
    });
    box(g, 510, 104, 410, 296, C.orange);
    TX(g, 534, 142, "In-RAM toolkits (SRILM, IRSTLM)", { "font-size": 18, fill: C.ink, "font-weight": 700 });
    TX(g, 534, 186, "keep every n-gram in RAM", { "font-size": 15 });
    TX(g, 534, 216, "RAM grows with corpus size", { "font-size": 15 });
    TX(g, 534, 246, "IRSTLM: prunes or approximates", { "font-size": 15 });
    /* RAM meter */
    TX(g, 534, 292, "RAM used on a 64 GB box", { "font-size": 13, fill: C.dim });
    S("rect", { x: 534, y: 306, width: 330, height: 26, rx: 5, fill: "none", stroke: C.line, "stroke-width": 1.4 }, g);
    var bar = S("rect", { x: 536, y: 308, width: 0, height: 22, rx: 4, fill: C.red }, g);
    S("line", { x1: 856, y1: 298, x2: 856, y2: 340, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "4 3" }, g);
    var die = TX(g, 700, 362, "dies at 64 GB", { "font-size": 15, fill: C.red, "font-weight": 700, opacity: 0 });
    TX(g, 40, 424, "Both routes trade smoothing quality for tractability: less data, or weaker counts.",
      { "font-size": 15, fill: C.sub });
    return {
      update: function (t) {
        mls.forEach(function (n, i) {
          n.setAttribute("opacity", clamp(ease(t) * 2.2 - i * 0.45, 0, 1));
        });
        var f = ease(t);
        bar.setAttribute("width", 326 * clamp(f * 1.35, 0, 1));
        die.setAttribute("opacity", clamp(f * 1.6 - 0.8, 0, 1));
      }
    };
  });

  /* ================= 2. the streaming pipeline ================= */
  step("KenLM: four passes, three sorts", "Every stage streams linearly over sorted data; RAM never grows with the corpus", function (g) {
    function stage(x, y, w, label, col) {
      box(g, x, y, w, 54, col, label, 14);
      return { x: x, y: y, w: w };
    }
    var s1 = stage(40, 130, 120, "Corpus", C.dim);
    var s2 = stage(200, 130, 130, "Counting", C.blue);
    var r1 = stage(370, 130, 90, "SORT", C.teal);
    var s3 = stage(500, 130, 140, "Adjust counts", C.blue);
    var r2 = stage(680, 130, 90, "SORT", C.teal);
    var s4 = stage(40, 260, 150, "Normalize", C.violet);
    var s5 = stage(230, 260, 150, "Interpolate", C.violet);
    var s6 = stage(420, 260, 130, "Join + trie", C.orange);
    var s7 = stage(590, 260, 110, "Model", C.orange);
    arrow(g, 160, 157, 200, 157);
    arrow(g, 330, 157, 370, 157);
    arrow(g, 460, 157, 500, 157);
    arrow(g, 640, 157, 680, 157);
    arrow(g, 725, 184, 725, 222);
    arrow(g, 680, 250, 115, 250, C.dim);
    arrow(g, 190, 287, 230, 287);
    arrow(g, 380, 287, 420, 287);
    arrow(g, 550, 287, 590, 287);
    /* route polyline for the travelling dot */
    var pts = [
      [100, 157], [415, 157], [725, 157], [725, 250], [115, 250],
      [115, 287], [580, 287]
    ];
    var segLen = [], total = 0, i;
    for (i = 1; i < pts.length; i++) {
      var L = Math.abs(pts[i][0] - pts[i - 1][0]) + Math.abs(pts[i][1] - pts[i - 1][1]);
      segLen.push(L); total += L;
    }
    var dot = S("circle", { r: 7, fill: C.teal, cx: pts[0][0], cy: pts[0][1] }, g);
    TX(g, 40, 356, "SORT = external merge sort: 64 MB buffers, arity set by RAM; spills to disk, merge-sorts blocks.",
      { "font-size": 14, fill: C.dim });
    TX(g, 40, 384, "Normalize emits u (pseudo prob) and b (backoff); interpolation adds the lower order: p = u + b.p.",
      { "font-size": 14, fill: C.dim });
    function atDist(d) {
      var acc = 0, j;
      for (j = 0; j < segLen.length; j++) {
        if (acc + segLen[j] >= d) {
          var f = (d - acc) / segLen[j];
          return [pts[j][0] + (pts[j + 1][0] - pts[j][0]) * f, pts[j][1] + (pts[j + 1][1] - pts[j][1]) * f];
        }
        acc += segLen[j];
      }
      return pts[pts.length - 1];
    }
    return {
      update: function (t) {
        var p = atDist(ease(t) * total);
        dot.setAttribute("cx", p[0]);
        dot.setAttribute("cy", p[1]);
      }
    };
  });

  /* ================= 3. two orders, two jobs ================= */
  step("Why two sorts: suffix + context", "Same n-grams, two keys - each sort unlocks one streaming pass", function (g) {
    box(g, 40, 104, 420, 260, C.blue);
    TX(g, 64, 140, "Suffix order (last word primary)", { "font-size": 17, fill: C.ink, "font-weight": 700 });
    var rowsL = ["parsing | love | I", "NLP | love | I", "parsing | the | NLP"];
    rowsL.forEach(function (s, i) {
      TX(g, 64, 186 + i * 34, s, { "font-size": 16, fill: C.ink });
    });
    var brL = S("path", { d: "M 320 174 L 334 174 L 334 208 L 320 208", fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 64, 290, "same suffix \"love I\" adjacent", { "font-size": 14, fill: C.sub });
    TX(g, 64, 318, "=> one running counter =", { "font-size": 14, fill: C.sub });
    TX(g, 64, 346, "    a(\"love I\") = 2  (types seen after it)", { "font-size": 14, fill: C.teal });

    box(g, 500, 104, 420, 260, C.violet);
    TX(g, 524, 140, "Context order (context primary)", { "font-size": 17, fill: C.ink, "font-weight": 700 });
    var rowsR = ["I | love | NLP", "I | love | parsing", "I | the | parsing"];
    rowsR.forEach(function (s, i) {
      TX(g, 524, 186 + i * 34, s, { "font-size": 16, fill: C.ink });
    });
    var brR = S("path", { d: "M 780 174 L 794 174 L 794 208 L 780 208", fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 524, 290, "all continuations of \"I love\" adjacent", { "font-size": 14, fill: C.sub });
    TX(g, 524, 318, "=> denominator sum_x a(x) in", { "font-size": 14, fill: C.sub });
    TX(g, 524, 346, "    a single pass per context", { "font-size": 14, fill: C.violet });
    TX(g, 40, 424, "Suffix order also lets interpolation stream: a word is visited before all of its extensions.",
      { "font-size": 15, fill: C.sub });
    return {
      update: function (t) {
        brL.setAttribute("opacity", clamp(ease(t) * 2 - 0.3, 0, 1));
        brR.setAttribute("opacity", clamp(ease(t) * 2 - 0.9, 0, 1));
      }
    };
  });
  /* ================= 4. sum + divide threads ================= */
  step("Normalization without buffering", "The context denominator is known only after the last continuation - so a second thread runs ahead", function (g) {
    var inp = box(g, 40, 230, 130, 60, C.dim, "input (ctx order)", 13);
    var sum = box(g, 260, 130, 190, 56, C.blue, "SUM thread (reads ahead)", 13);
    var sec = box(g, 540, 130, 170, 56, C.teal, "secondary stream", 13);
    TX(g, 540, 204, "short: stays in cache", { "font-size": 13, fill: C.dim });
    var div = box(g, 260, 320, 190, 56, C.violet, "DIVIDE thread", 13);
    var out = box(g, 540, 320, 200, 56, C.orange, "(w, u, b) records", 13);
    arrow(g, 170, 240, 260, 172);
    arrow(g, 450, 158, 540, 158);
    arrow(g, 625, 186, 400, 320);
    arrow(g, 170, 278, 260, 340);
    arrow(g, 450, 348, 540, 348);
    var d1 = S("circle", { r: 6, fill: C.blue }, g);
    var d2 = S("circle", { r: 6, fill: C.teal }, g);
    function walk(p, t) {
      var f = (t * 2) % 1;
      return [p[0][0] + (p[1][0] - p[0][0]) * f, p[0][1] + (p[1][1] - p[0][1]) * f];
    }
    TX(g, 40, 424, "Summing writes denominator + backoff terms per context; dividing consumes them record by record.",
      { "font-size": 14, fill: C.sub });
    TX(g, 40, 452, "Buffering everything instead would cost O(N x vocabulary) RAM.",
      { "font-size": 14, fill: C.dim });
    return {
      update: function (t) {
        var a = walk([[170, 240], [260, 172]], t);
        d1.setAttribute("cx", a[0]); d1.setAttribute("cy", a[1]);
        var b = walk([[540, 170], [430, 316]], t);
        d2.setAttribute("cx", b[0]); d2.setAttribute("cy", b[1]);
        sec.setAttribute("stroke-width", 1.6 + 1.4 * Math.abs(Math.sin(t * Math.PI * 2)));
      }
    };
  });

  /* ================= 5. interpolation ladder ================= */
  step("Interpolation: one recursive formula", "p = u + b . (lower order), streamed bottom-up in suffix-lexicographic order", function (g) {
    var lv = [
      { y: 120, t: "5-gram:  p(w | w4 w3 w2)  =  u  +  b . p(w | w3 w2)", c: C.blue },
      { y: 184, t: "            ...            =  u  +  b . p(w | w2)", c: C.blue },
      { y: 248, t: "            ...            =  u  +  b . p(w)", c: C.blue },
      { y: 312, t: "unigram:  p(w)  =  u  +  b(e) . 1/|V|   (uniform floor)", c: C.teal }
    ];
    var boxes = lv.map(function (L) {
      var r = S("rect", { x: 120, y: L.y, width: 720, height: 48, rx: 8, fill: "#141b23", stroke: L.c, "stroke-width": 1.6 }, g);
      TX(g, 140, L.y + 31, L.t, { "font-size": 17, fill: C.ink, "font-family": "ui-monospace, monospace" });
      return r;
    });
    arrow(g, 480, 312, 480, 300, C.teal);
    arrow(g, 480, 248, 480, 236);
    arrow(g, 480, 184, 480, 172);
    TX(g, 120, 400, "Unknown word: count 0, so only the uniform term b(e)/|V| survives.", { "font-size": 14, fill: C.sub });
    TX(g, 120, 428, "Suffix-lexicographic streams: the lower-order value is always ready in time.", { "font-size": 14, fill: C.sub });
    return {
      update: function (t) {
        boxes.forEach(function (r, i) {
          var on = clamp(ease(t) * (lv.length + 0.5) - (lv.length - 1 - i), 0, 1);
          r.setAttribute("stroke-width", 1.6 + 2.4 * on);
          r.setAttribute("opacity", 0.45 + 0.55 * on);
        });
      }
    };
  });

  /* ================= 6. headline numbers ================= */
  step("What it bought (2013)", "Heafield, Pouzyrevsky, Clark, Koehn - ACL 2013, released as KenLM (LGPL)", function (g) {
    TX(g, 40, 128, "302M-token unpruned estimate vs SRILM (lower is better)", { "font-size": 17, fill: C.ink, "font-weight": 700 });
    var defs = [
      { x: 90, lab: "RAM", v: 7.7, c: C.teal },
      { x: 330, lab: "wall time", v: 14.0, c: C.blue },
      { x: 570, lab: "CPU time", v: 25.4, c: C.orange }
    ];
    defs.forEach(function (d) {
      S("rect", { x: d.x, y: 160, width: 46, height: 180, rx: 6, fill: "none", stroke: C.line, "stroke-width": 1.4 }, g);
    });
    var bars = defs.map(function (d) {
      return S("rect", { x: d.x + 2, y: 340, width: 42, height: 0, rx: 5, fill: d.c }, g);
    });
    var vls = defs.map(function (d, i) {
      return TX(g, d.x + 60, 340, d.v.toFixed(1) + "%", { "font-size": 20, fill: d.c, "font-weight": 800 });
    });
    defs.forEach(function (d, i) {
      TX(g, d.x + 23, 366, d.lab, { "font-size": 14, "text-anchor": "middle", fill: C.dim });
    });
    TX(g, 700, 200, "126B tokens,", { "font-size": 26, fill: C.ink, "font-weight": 800 });
    TX(g, 700, 236, "one machine", { "font-size": 26, fill: C.teal, "font-weight": 800 });
    TX(g, 700, 280, "140 GB RAM, 6 HDDs", { "font-size": 15, fill: C.sub });
    TX(g, 700, 308, "2.8 days wall / 5.4 CPU-days", { "font-size": 15, fill: C.sub });
    TX(g, 700, 336, "59.8B unique 5-grams", { "font-size": 15, fill: C.sub });
    TX(g, 40, 410, "+0.8 uncased BLEU on all three WMT13 pairs (Czech 27.4->28.2, French 32.6->33.4, Spanish 31.8->32.6)",
      { "font-size": 15, fill: C.sub });
    var ctr = makeCounters(g, [
      { x: 240, c: C.teal, label: "tokens on one machine" },
      { x: 480, c: C.blue, label: "days to estimate" },
      { x: 720, c: C.orange, label: "BLEU gain, 3 pairs" }
    ]);
    return {
      update: function (t) {
        var f = ease(t);
        bars.forEach(function (b, i) {
          var h = 176 * (defs[i].v / 30) * clamp(f * 1.5 - i * 0.15, 0, 1);
          b.setAttribute("height", h);
          b.setAttribute("y", 340 - h);
          if (h > 90) {
            vls[i].setAttribute("x", defs[i].x + 23);
            vls[i].setAttribute("text-anchor", "middle");
            vls[i].setAttribute("y", 332 - h);
          } else {
            vls[i].setAttribute("x", defs[i].x + 60);
            vls[i].setAttribute("text-anchor", "start");
            vls[i].setAttribute("y", 346 - h);
          }
          vls[i].setAttribute("opacity", clamp(f * 1.6 - i * 0.2, 0, 1));
        });
        ctr.set(["126B", "2.8", "+0.8"]);
      }
    };
  });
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
    TX(svg, 40, 54, "KenLM: Kneser-Ney on one machine", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Streaming passes plus disk sorts estimate unpruned KN smoothing at 126B tokens.",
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