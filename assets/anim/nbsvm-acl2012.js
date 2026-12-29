/* NBSVM: Baselines and Bigrams (Wang & Manning — ACL 2012, P12-2018) — 6 scenes.
   All numbers from the paper's Tables 1–4 (aclanthology.org/P12-2018.pdf). */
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
  function lerp(a, b, t) { return t < a ? a : t > b ? b : a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var DUR = 2600, HOLD = 500;
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": "600", "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label above + value at end */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(0, w * frac));
        if (showVal) val.setAttribute("opacity", 1);
      }
    };
  }

  /* staggered bar animation: bars = [{bar, f}, ...] */
  function runBars(bars, t) {
    for (var i = 0; i < bars.length; i++) {
      var e = ease(clamp((t - i * 0.12) / 0.45, 0, 1));
      bars[i].bar.set(bars[i].f * e, e >= 0.8);
    }
  }

  /* card box with title + lines; returns group (for fading) */
  function card(g, x, y, w, h, col, title, lines) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a22", stroke: col, "stroke-width": 1.5 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle" });
    for (var i = 0; i < lines.length; i++) {
      TX(grp, x + 14, y + 54 + i * 22, lines[i], { "font-size": 13.5, fill: C.sub });
    }
    return grp;
  }

  /* arrow with head from (x1,y1) to (x2,y2) */
  function arrow(g, x1, y1, x2, y2, col) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - 9 * Math.cos(ang - 0.45)) + "," + (y2 - 9 * Math.sin(ang - 0.45)) + " " +
        (x2 - 9 * Math.cos(ang + 0.45)) + "," + (y2 - 9 * Math.sin(ang + 0.45)),
      fill: col || C.dim
    }, g);
    return [ln, p];
  }

  /* ---------- Scene 1: one linear classifier, three recipes ---------- */
  step(
    "MNB, SVM, and NBSVM are all y = sign(w·x + b); they differ only in the input vector and how the weights are fit.",
    "All numbers from the paper's Tables 2–4; α = 1, C = 0.1 (SVM), C = 1 (NBSVM), β = 0.25.",
    function (g) {
      heading(g, "One linear classifier, three recipes");
      var eq = TX(g, 480, 168, "y = sign( w·x + b )", { "font-size": 24, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var cards = [
        card(g, 60, 210, 270, 190, C.blue, "MNB (generative)", [
          "x = f  (binarized counts)",
          "w = r  (log-count ratio)",
          "b = log(N+ / N−)",
          "no training loop at all"
        ]),
        card(g, 345, 210, 270, 190, C.orange, "SVM (discriminative)", [
          "x = f  (binarized counts)",
          "LIBLINEAR, L2 loss",
          "C = 0.1",
          "margin-based fit of w, b"
        ]),
        card(g, 630, 210, 270, 190, C.teal, "NBSVM (the hybrid)", [
          "x = r ∘ f  (ratio × counts)",
          "same SVM, C = 1",
          "w′ blends SVM w toward the",
          "mean NB weight (β = 0.25)"
        ])
      ];
      var note = TX(g, 480, 448, "The three 'baselines' of 2012 sentiment papers are one equation with three choices.",
        { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          eq.setAttribute("opacity", ease(clamp(t / 0.2, 0, 1)));
          for (var i = 0; i < cards.length; i++) {
            cards[i].setAttribute("opacity", ease(clamp((t - 0.15 - i * 0.18) / 0.3, 0, 1)));
          }
          note.setAttribute("opacity", ease(clamp((t - 0.75) / 0.25, 0, 1)));
        }
      };
    }
  );

  /* ---------- Scene 2: the log-count ratio pipeline ---------- */
  step(
    "Smooth class-conditional counts with α = 1, normalize, and take logs: every feature gets one number — its class log-odds.",
    "r is the paper's central object: MNB's weights and NBSVM's feature scaling both come from it.",
    function (g) {
      heading(g, "The one vector that drives everything: the log-count ratio");
      var b1 = card(g, 60, 170, 240, 110, C.sub, "counts", ["f(i): unigram + bigram", "counts per document"]);
      var b2 = card(g, 360, 170, 240, 110, C.sub, "smooth + pool", [
        "p = α + Σ f  (positive)",
        "q = α + Σ f  (negative)"
      ]);
      var b3 = card(g, 660, 170, 240, 110, C.teal, "log-count ratio", [
        "r = log( (p/|p|₁)",
        "        / (q/|q|₁) )"
      ]);
      var a1 = arrow(g, 300, 225, 358, 225);
      var a2 = arrow(g, 600, 225, 658, 225);
      var b4 = card(g, 180, 350, 260, 96, C.blue, "MNB", ["weights w = r directly"]);
      var b5 = card(g, 520, 350, 260, 96, C.teal, "NBSVM", ["features x = r ∘ f — each word", "pre-scaled by its log-odds r"]);
      var a3 = arrow(g, 740, 282, 400, 348);
      var a4 = arrow(g, 820, 282, 660, 348);
      var note = TX(g, 480, 478, "Binarizing counts first (f = 1 if the word occurs) gains ~1% over raw counts.",
        { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var flow = [b1, b2, b3, a1[0], a1[1], a2[0], a2[1]];
      var branches = [b4, b5, a3[0], a3[1], a4[0], a4[1]];
      return {
        update: function (t) {
          for (var i = 0; i < flow.length; i++) flow[i].setAttribute("opacity", ease(clamp((t - i * 0.05) / 0.3, 0, 1)));
          for (var j = 0; j < branches.length; j++) branches[j].setAttribute("opacity", ease(clamp((t - 0.45 - j * 0.05) / 0.3, 0, 1)));
          note.setAttribute("opacity", ease(clamp((t - 0.8) / 0.2, 0, 1)));
        }
      };
    }
  );

  /* ---------- Scene 3: snippets — MNB beats SVM ---------- */
  step(
    "On short snippets (3–24 words), binarized MNB beats the linear SVM on 3 of 4 datasets — MPQA is the exception where everything clusters.",
    "Table 2: axis starts at 75% so the gaps are visible; Δ per dataset is the p < 0.05 significance bound.",
    function (g) {
      heading(g, "Short snippets: Naive Bayes beats the SVM");
      var sets = [
        { name: "RT-s", mnb: 79.0, svm: 77.7 },
        { name: "MPQA", mnb: 86.3, svm: 86.7 },
        { name: "CR", mnb: 80.0, svm: 80.8 },
        { name: "Subj.", mnb: 93.6, svm: 91.7 }
      ];
      var bars = [];
      for (var i = 0; i < sets.length; i++) {
        var gy = 165 + i * 80;
        TX(g, 80, gy + 30, sets[i].name, { "font-size": 16, "font-weight": 700, fill: C.ink });
        bars.push({ bar: hbar(g, 200, gy, 560, 16, C.teal, "MNB-bi", sets[i].mnb.toFixed(1)), f: (sets[i].mnb - 75) / 20 });
        bars.push({ bar: hbar(g, 200, gy + 38, 560, 16, C.orange, "SVM-bi", sets[i].svm.toFixed(1)), f: (sets[i].svm - 75) / 20 });
      }
      var note = TX(g, 480, 486, "Axis starts at 75%. MNB wins RT-s, CR, Subj.; SVM edges MPQA (86.7 vs 86.3, within noise).",
        { "font-size": 14.5, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var k = 0; k < bars.length; k++) {
            var e = ease(clamp((t - k * 0.045) / 0.5, 0, 1));
            bars[k].bar.set(bars[k].f * e, e >= 0.8);
          }
          note.setAttribute("opacity", ease(clamp((t - 0.7) / 0.3, 0, 1)));
        }
      };
    }
  );

  /* ---------- Scene 4: long reviews — SVM/NBSVM win ---------- */
  step(
    "On full-length reviews NB's independence assumptions break; the SVM wins, and NBSVM beats everything published — even systems trained with extra unlabeled data.",
    "Table 3: axis starts at 84%. Full+Unlab'd+BoW (Maas et al.) scores 88.9 / 88.89 with additional data.",
    function (g) {
      heading(g, "Long reviews flip it: the SVM wins");
      var sets = [
        { name: "RT-2k", mnb: 85.85, svm: 87.40, nbsvm: 89.45 },
        { name: "IMDB", mnb: 86.59, svm: 89.16, nbsvm: 91.22 }
      ];
      var bars = [];
      for (var i = 0; i < sets.length; i++) {
        var gy = 175 + i * 140;
        TX(g, 80, gy + 34, sets[i].name, { "font-size": 17, "font-weight": 700, fill: C.ink });
        bars.push({ bar: hbar(g, 200, gy, 560, 18, C.teal, "MNB-bi", sets[i].mnb.toFixed(2)), f: (sets[i].mnb - 84) / 8 });
        bars.push({ bar: hbar(g, 200, gy + 44, 560, 18, C.orange, "SVM-bi", sets[i].svm.toFixed(2)), f: (sets[i].svm - 84) / 8 });
        bars.push({ bar: hbar(g, 200, gy + 88, 560, 18, C.blue, "NBSVM-bi", sets[i].nbsvm.toFixed(2)), f: (sets[i].nbsvm - 84) / 8 });
      }
      var note = TX(g, 480, 486, "Axis starts at 84%. NBSVM-bi: 89.45 RT-2k, 91.22 IMDB — at or beyond the published state of the art.",
        { "font-size": 14.5, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var k = 0; k < bars.length; k++) {
            var e = ease(clamp((t - k * 0.05) / 0.5, 0, 1));
            bars[k].bar.set(bars[k].f * e, e >= 0.8);
          }
          note.setAttribute("opacity", ease(clamp((t - 0.7) / 0.3, 0, 1)));
        }
      };
    }
  );

  /* ---------- Scene 5: bigram gains — sentiment vs topics ---------- */
  step(
    "Word bigrams are a consistent, sometimes large win for sentiment — but on topic classification the gains shrink to noise or turn negative.",
    "Tables 2–4: bigram gain = accuracy(bi) − accuracy(uni) in points; trigrams slightly hurt everywhere.",
    function (g) {
      heading(g, "Bigrams: sentiment loves them, topics tolerate them");
      TX(g, 90, 152, "SENTIMENT (MNB, uni → bi)", { "font-size": 13, "font-weight": 700, fill: C.teal });
      var sent = [
        { name: "RT-s", d: 1.1 }, { name: "RT-2k", d: 2.4 },
        { name: "IMDB", d: 3.0 }, { name: "Subj.", d: 1.0 }
      ];
      TX(g, 90, 340, "TOPICS (MNB, uni → bi)", { "font-size": 13, "font-weight": 700, fill: C.orange });
      var top = [
        { name: "AthR", d: 0.1 }, { name: "XGraph", d: 1.2 }, { name: "BbCrypt", d: 0.1 }
      ];
      var bars = [];
      var i, gy;
      for (i = 0; i < sent.length; i++) {
        gy = 165 + i * 40;
        TX(g, 90, gy + 14, sent[i].name, { "font-size": 14, fill: C.sub });
        bars.push({ bar: hbar(g, 230, gy, 420, 16, C.teal, "", "+" + sent[i].d.toFixed(1)), f: sent[i].d / 3.2 });
      }
      for (i = 0; i < top.length; i++) {
        gy = 353 + i * 40;
        TX(g, 90, gy + 14, top[i].name, { "font-size": 14, fill: C.sub });
        bars.push({ bar: hbar(g, 230, gy, 420, 16, C.orange, "", "+" + top[i].d.toFixed(1)), f: top[i].d / 3.2 });
      }
      var note = TX(g, 480, 486, "NBSVM-bi even loses 0.2–0.5 on topics — bigrams capture modified verbs and nouns: a sentiment phenomenon.",
        { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var k = 0; k < bars.length; k++) {
            var e = ease(clamp((t - k * 0.05) / 0.5, 0, 1));
            bars[k].bar.set(bars[k].f * e, e >= 0.8);
          }
          note.setAttribute("opacity", ease(clamp((t - 0.75) / 0.25, 0, 1)));
        }
      };
    }
  );

  /* ---------- Scene 6: headline — NBSVM everywhere ---------- */
  step(
    "NBSVM is the robust winner: best or near-best on every one of the eight datasets, with no lexicons, no stopwords, and no extra data.",
    "Tables 2–4: NBSVM-bi accuracy per dataset; the simple 2012 baseline that topped most published results.",
    function (g) {
      heading(g, "The headline: NBSVM beats most published state of the art");
      var sets = [
        { name: "RT-s", v: 79.4, vs: "79.4" }, { name: "MPQA", v: 86.3, vs: "86.3" },
        { name: "CR", v: 81.8, vs: "81.8" }, { name: "Subj.", v: 93.2, vs: "93.2" },
        { name: "RT-2k", v: 89.45, vs: "89.45" }, { name: "IMDB", v: 91.22, vs: "91.22" }
      ];
      var bars = [];
      for (var i = 0; i < sets.length; i++) {
        var gy = 152 + i * 37;
        TX(g, 90, gy + 14, sets[i].name, { "font-size": 14.5, fill: C.sub });
        bars.push({ bar: hbar(g, 200, gy, 520, 16, C.teal, "", sets[i].vs), f: sets[i].v / 100 });
      }
      var tiles = S("g", null, g);
      var td = [
        { x: 65, big: "99.7", small: "BbCrypt (NBSVM-uni)" },
        { x: 345, big: "0", small: "lexicons · stopwords · extra data" },
        { x: 625, big: "β = ¼", small: "robust for β in [¼, 1]" }
      ];
      for (var j = 0; j < td.length; j++) {
        S("rect", { x: td[j].x, y: 392, width: 270, height: 72, rx: 10, fill: "#141a22", stroke: C.line }, tiles);
        TX(tiles, td[j].x + 135, 424, td[j].big, { "font-size": 24, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
        TX(tiles, td[j].x + 135, 448, td[j].small, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      }
      return {
        update: function (t) {
          for (var k = 0; k < bars.length; k++) {
            var e = ease(clamp((t - k * 0.05) / 0.5, 0, 1));
            bars[k].bar.set(bars[k].f * e, e >= 0.8);
          }
          tiles.setAttribute("opacity", ease(clamp((t - 0.6) / 0.25, 0, 1)));
        }
      };
    }
  );

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "NBSVM: simple, good sentiment classification", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Wang & Manning, ACL 2012 — one linear classifier, three recipes, eight datasets.",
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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