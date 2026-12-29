/* Low-Resource NLP Survey (Hedderich et al. - NAACL 2021) - 5 scenes.
   All numbers from the paper (2021.naacl-main.201): Table 1; Figures 1-2. */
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
  function lerp(a, b, t) { return a + (b - a) * (t < 0 ? 0 : t > 1 ? 1 : t); }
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
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": 600, "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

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

  /* graph node: circle + label */
  function node(g, cx, cy, r, label, col, fillCol) {
    var grp = S("g", null, g);
    S("circle", { cx: cx, cy: cy, r: r, fill: fillCol || "#141a22", stroke: col, "stroke-width": 2 }, grp);
    TX(grp, cx, cy + r + 20, label, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
    return grp;
  }
  /* ---- scene 1: what low-resource looks like ---- */
  step("What 'low-resource' looks like", "Six languages: bar length is speaker count on a log scale; the value is how many tasks exist (Figure 1).", function (g, t) {
    heading(g, "Scarce data comes in several shapes at once");
    var rows = [
      ["English — 1000M speakers", 1.0, "18 tasks"],
      ["Hausa — 60M speakers", 0.595, "10 tasks"],
      ["Yoruba — 40M speakers", 0.538, "13 tasks"],
      ["Quechuan — 8M speakers", 0.318, "8 tasks"],
      ["Nahuatl — 1.7M speakers", 0.158, "6 tasks"],
      ["Estonian — 1.3M speakers", 0.123, "15 tasks"]
    ];
    var fills = [], labs = [];
    for (var r = 0; r < rows.length; r++) {
      var y0 = 140 + r * 56;
      TX(g, 250, y0 + 16, rows[r][0], {"text-anchor": "end", fill: C.sub, "font-size": 14});
      S("rect", {x: 260, y: y0, width: 560, height: 22, rx: 4, fill: C.line}, g);
      var f = S("rect", {x: 260, y: y0, width: 0, height: 22, rx: 4, fill: r < 1 ? C.teal : C.blue}, g);
      fills.push(f);
      var v = TX(g, 832, y0 + 16, rows[r][2], {"text-anchor": "start", fill: C.ink, "font-size": 14, "font-weight": 600});
      labs.push(v);
    }
    var note = TX(g, 480, 468, "310+ languages have 1M+ speakers, yet support shrinks with resources: Nahuatl keeps 6 tasks, English 18.", {"text-anchor": "middle", fill: C.orange, "font-size": 15});
    return { update: function (tt) {
      for (var i = 0; i < fills.length; i++) {
        fills[i].setAttribute("width", Math.max(0, 560 * rows[i][1] * ease(clamp((tt - 0.1 - i * 0.1) / 0.4, 0, 1))));
        labs[i].setAttribute("opacity", clamp(tt * 3 - 0.5 - i * 0.1));
      }
      note.setAttribute("opacity", clamp(tt * 2 - 1.4));
    } };
  });

  /* ---- scene 2: the eight-family taxonomy ---- */
  step("One menu, three groups", "Table 1 sorts eight families by what they pay with and what they return.", function (g, t) {
    heading(g, "Eight families, grouped by what they spend");
    var cols = [
      [C.blue, "Data-centric (§4)", ["Augmentation — heuristics", " → more labeled data", "Distant supervision —", " gazetteers → weak labels", "Cross-lingual projection —", " parallel corpora → labels", " (languages only)"]],
      [C.teal, "Representation-centric (§5)", ["Embeddings & pretrained LMs", " — unlabeled text, 270+", "LM domain adaptation —", " unlabeled domain text", "Multilingual LMs —", " mBERT 104, XLM-R 100"]],
      [C.orange, "Training-centric (§6)", ["Adversarial discriminator", " — extra datasets,", " invariant representations", "Meta-learning —", " auxiliary tasks,", " fast adaptation"]]
    ];
    var cards = [];
    for (var i = 0; i < 3; i++) {
      cards.push(card(g, 45 + i * 300, 120, 280, 250, cols[i][0], cols[i][1], cols[i][2]));
    }
    var note = TX(g, 480, 420, "Pay with labeled data + heuristics → more labeled data; pay with unlabeled text → better representations.", {"text-anchor": "middle", fill: C.ink, "font-size": 15});
    var note2 = TX(g, 480, 452, "Only cross-lingual projection and multilingual LMs help languages but not new domains.", {"text-anchor": "middle", fill: C.orange, "font-size": 15});
    return { update: function (tt) {
      for (var i = 0; i < cards.length; i++) cards[i].setAttribute("opacity", clamp(tt * 3 - i * 0.3));
      note.setAttribute("opacity", clamp(tt * 2 - 1.0));
      note2.setAttribute("opacity", clamp(tt * 2 - 1.3));
    } };
  });

  /* ---- scene 3: minting labels from heuristics ---- */
  step("Minting labels without annotators", "Two data-centric pipelines from Section 4: distant supervision and augmentation.", function (g, t) {
    heading(g, "Cheap knowledge becomes training labels");
    var a = card(g, 60, 140, 250, 90, C.blue, "Distant supervision (§4.2)", ["gazetteer: 'Lagos' = LOC", "Mintz 2009 patterns on raw text"]);
    var b = card(g, 355, 140, 250, 90, C.blue, "Weak labels", ["every sentence with 'Lagos'", "gets a tagged token — 10k labels"]);
    var c = card(g, 650, 140, 250, 90, C.teal, "Trained tagger", ["no annotation campaign", "heuristic noise included"]);
    arrow(g, 310, 185, 355, 185, C.sub);
    arrow(g, 605, 185, 650, 185, C.sub);
    var d = card(g, 60, 300, 250, 90, C.orange, "Augmentation (§4.1)", ["synonym swap, tree ops,", "back-translation, LM samples"]);
    var e = card(g, 355, 300, 250, 90, C.orange, "More labeled pairs", ["'committee' → 'board'", "pivot-language round trip"]);
    var f2 = card(g, 650, 300, 250, 90, C.teal, "Doubled coverage", ["same labels, more sentences", "zero annotation cost"]);
    arrow(g, 310, 345, 355, 345, C.sub);
    arrow(g, 605, 345, 650, 345, C.sub);
    var note = TX(g, 480, 420, "Label rephrasing through LMs (Opitz 2019; Schick & Schütze 2020) extends both pipelines.", {"text-anchor": "middle", fill: C.ink, "font-size": 15});
    var note2 = TX(g, 480, 452, "Cross-lingual projection (§4.3) does the same across parallel corpora — languages yes, domains no.", {"text-anchor": "middle", fill: C.sub, "font-size": 14});
    return { update: function (tt) {
      var boxes = [a, b, c, d, e, f2];
      for (var i = 0; i < boxes.length; i++) boxes[i].setAttribute("opacity", clamp(tt * 3 - i * 0.18));
      note.setAttribute("opacity", clamp(tt * 2 - 1.1));
      note2.setAttribute("opacity", clamp(tt * 2 - 1.4));
    } };
  });

  /* ---- scene 4: the representation ladder ---- */
  step("Borrowing representations instead of labels", "Section 5: three rungs, each needing less labeled data than the last.", function (g, t) {
    heading(g, "The transfer ladder");
    var rungs = [
      [40, 360, C.blue, "Subword embeddings (§5.1)", ["fastText / BPE, unlabeled text", "published for 270+ languages"]],
      [340, 265, C.teal, "Domain adaptation (§5.2)", ["continue LM on domain text", "TACA gap study; BioBERT, SciBERT"]],
      [640, 170, C.orange, "Multilingual LMs (§5.3)", ["mBERT on 104 languages,", "XLM-R on 100 — shared space"]]
    ];
    var cards = [];
    for (var i = 0; i < 3; i++) {
      cards.push(card(g, rungs[i][0], rungs[i][1], 280, 100, rungs[i][2], rungs[i][3], rungs[i][4]));
      if (i < 2) arrow(g, rungs[i][0] + 280, rungs[i][1] + 40, rungs[i + 1][0], rungs[i + 1][1] + 70, C.sub);
    }
    var note = TX(g, 480, 490, "No rung requires labeled target data — that is exactly what scarce settings lack.", {"text-anchor": "middle", fill: C.ink, "font-size": 15});
    return { update: function (tt) {
      for (var i = 0; i < cards.length; i++) cards[i].setAttribute("opacity", clamp(tt * 3 - i * 0.35));
      note.setAttribute("opacity", clamp(tt * 2 - 1.2));
    } };
  });

  /* ---- scene 5: the coverage ceiling ---- */
  step("How far transfer actually reaches", "Figure 2 headline: of 30 language families with 1M+ speakers, multilingual LMs cover about half.", function (g, t) {
    heading(g, "The coverage ceiling of multilingual pretraining");
    var rows = [
      ["Families with >1M speakers", 30, C.dim],
      ["mBERT covers", 15, C.teal],
      ["RoBERTa covers", 14, C.orange]
    ];
    var fills = [], vals = [];
    for (var r = 0; r < rows.length; r++) {
      var y0 = 140 + r * 84;
      TX(g, 215, y0 + 18, rows[r][0], {"text-anchor": "end", fill: C.sub, "font-size": 15});
      S("rect", {x: 225, y: y0, width: 500, height: 26, rx: 4, fill: C.line}, g);
      var f = S("rect", {x: 225, y: y0, width: 0, height: 26, rx: 4, fill: rows[r][2]}, g);
      fills.push(f);
      var v = TX(g, 735, y0 + 18, String(rows[r][1]), {"text-anchor": "start", fill: C.ink, "font-size": 15, "font-weight": 700});
      vals.push(v);
    }
    var note = TX(g, 480, 408, "Asian families 16: mBERT 13, RoBERTa 12  •  European 6: 5 and 4  •  African 8: 2 and 2", {"text-anchor": "middle", fill: C.ink, "font-size": 14});
    var note2 = TX(g, 480, 438, "South American 3: 0  •  North American 3: 0  •  Oceanic 1: 0 — transfer stops at the edges.", {"text-anchor": "middle", fill: C.orange, "font-size": 15});
    return { update: function (tt) {
      for (var i = 0; i < fills.length; i++) {
        fills[i].setAttribute("width", Math.max(0, 500 * (rows[i][1] / 30) * ease(clamp((tt - 0.1 - i * 0.15) / 0.4, 0, 1))));
        vals[i].setAttribute("opacity", clamp(tt * 3 - 0.6 - i * 0.15));
      }
      note.setAttribute("opacity", clamp(tt * 2 - 1.1));
      note2.setAttribute("opacity", clamp(tt * 2 - 1.4));
    } };
  }
  );  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Low-Resource NLP: A Survey", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Hedderich et al., NAACL 2021 — eight method families for scarce data, sorted by what they cost.",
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
      ".pwa-play{background:" + C.teal + ";color:#08302a}" +
      ".pwa-nav{background:#1b2530;color:" + C.sub + "}";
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