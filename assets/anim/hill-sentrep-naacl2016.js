/* Hill, Cho & Korhonen (arXiv 1602.03483, NAACL 2016) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/hill-sentrep-naacl2016.js"></script>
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
var FOOTER = "Hill, Cho & Korhonen (arXiv 1602.03483, NAACL 2016)";
  /* ---------- scene 1: one corpus, two cohorts ---------- */
  step("One corpus feeds two cohorts: downstream classifier features, or cosine against human ratings.", FOOTER, function (g) {
    var corp = S("g", {}, g), sup = S("g", {}, g), uns = S("g", {}, g), note = S("g", {}, g);
    box(corp, 310, 116, 340, 46, C.orange, "Toronto Books \u2013 70m ordered sentences", 15);
    var r1 = S("rect", { x: 95, y: 218, width: 355, height: 152, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5 }, sup);
    TX(sup, 272, 250, "supervised cohort", { "font-size": 18, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
    TX(sup, 272, 286, "vectors \u2192 classifier features", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
    TX(sup, 272, 316, "MSRP \u00b7 SUBJ \u00b7 MPQA", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    TX(sup, 272, 342, "CR \u00b7 TREC", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    var r2 = S("rect", { x: 510, y: 218, width: 355, height: 152, rx: 10, fill: "#141b23", stroke: C.blue, "stroke-width": 1.5 }, uns);
    TX(uns, 687, 250, "unsupervised cohort", { "font-size": 18, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
    TX(uns, 687, 286, "cosine \u2192 human relatedness", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
    TX(uns, 687, 316, "STS-2014 \u00b7 six domains", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    TX(uns, 687, 342, "SICK entailment", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    arrow(corp, 400, 166, 300, 212, C.dim);
    arrow(corp, 560, 166, 660, 212, C.dim);
    TX(note, 480, 418, "Every model trains on the same corpus \u2014 and the rankings disagree by cohort.", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
    TX(note, 480, 448, "Cronbach's alpha: 0.81 overall, higher within each cohort.", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    return { update: function (t) {
      corp.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
      sup.setAttribute("opacity", ease(clamp(t * 3 - 0.7, 0, 1)));
      uns.setAttribute("opacity", ease(clamp(t * 3 - 1.3, 0, 1)));
      note.setAttribute("opacity", ease(clamp(t * 3 - 1.9, 0, 1)));
    } };
  });

  /* ---------- scene 2: FastSent ---------- */
  step("FastSent sums word embeddings into one vector, then trains it to name its neighbour.", FOOTER, function (g) {
    var rA = S("g", {}, g), rB = S("g", {}, g), sumg = S("g", {}, g), loss = S("g", {}, g);
    function chip(parent, x, y, w, label, col) {
      S("rect", { x: x, y: y, width: w, height: 38, rx: 7, fill: "#141b23", stroke: col, "stroke-width": 1.5 }, parent);
      TX(parent, x + w / 2, y + 25, label, { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    }
    var wa = ["the", "chef", "cooked"], wb = ["dinner", "smelled", "great"], i;
    for (i = 0; i < 3; i++) { chip(rA, 80 + i * 108, 124, 96, wa[i], C.teal); chip(rB, 80 + i * 108, 196, 96, wb[i], C.teal); }
    TX(rA, 80, 112, "sentence i", { "font-size": 13, fill: C.dim });
    TX(rB, 80, 184, "sentence i+1", { "font-size": 13, fill: C.dim });
    box(sumg, 452, 142, 210, 56, C.orange, "s = \u03a3 u_w", 20);
    TX(sumg, 557, 222, "elementwise sum of word vectors (100-d)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    arrow(sumg, 408, 143, 448, 158, C.dim);
    arrow(sumg, 408, 215, 448, 186, C.dim);
    var sm = S("rect", { x: 80, y: 288, width: 380, height: 56, rx: 10, fill: "#141b23", stroke: C.blue, "stroke-width": 1.5 }, loss);
    TX(loss, 270, 312, "softmax over 30,000-word vocabulary", { "font-size": 15, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
    TX(loss, 270, 334, "which sentence is the true neighbour?", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    chip(loss, 520, 288, 190, "next sentence \u2713", C.teal);
    chip(loss, 520, 336, 190, "random sentence \u2717", C.red);
    TX(g, 480, 424, "One pass over the corpus trains everything: 2 hours on CPU.", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
    return { update: function (t) {
      rA.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
      rB.setAttribute("opacity", ease(clamp(t * 3 - 0.5, 0, 1)));
      sumg.setAttribute("opacity", ease(clamp(t * 3 - 1.0, 0, 1)));
      loss.setAttribute("opacity", ease(clamp(t * 3 - 1.6, 0, 1)));
    } };
  });

  /* ---------- scene 3: SDAE ---------- */
  step("The SDAE ignores order: it encodes a noised bag of sentences and rebuilds every word.", FOOTER, function (g) {
    var inp = S("g", {}, g), hid = S("g", {}, g), out = S("g", {}, g), note = S("g", {}, g);
    function chip(parent, x, y, w, label, col) {
      S("rect", { x: x, y: y, width: w, height: 34, rx: 6, fill: "#141b23", stroke: col, "stroke-width": 1.4 }, parent);
      TX(parent, x + w / 2, y + 23, label, { "font-size": 13, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    }
    var words = ["chef", "the", "dinner", "cooked", "smelled"], i;
    for (i = 0; i < 5; i++) chip(inp, 70 + (i % 2) * 30, 130 + i * 52, 130, words[i], C.blue);
    TX(inp, 135, 112, "unordered word set", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    TX(inp, 135, 408, "10% of words dropped", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
    var hb = S("rect", { x: 340, y: 170, width: 190, height: 150, rx: 10, fill: "#141b23", stroke: C.violet, "stroke-width": 1.6 }, hid);
    TX(hid, 435, 232, "hidden layer", { "font-size": 16, fill: C.violet, "text-anchor": "middle", "font-weight": 700 });
    TX(hid, 435, 262, "sentence vector", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(hid, 435, 288, "up to 4800-d", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    var rw = ["chef", "dinner", "cooked"], j;
    for (j = 0; j < 3; j++) chip(out, 640, 176 + j * 56, 130, rw[j], C.teal);
    TX(out, 705, 368, "reconstruct the input", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
    arrow(g, 245, 245, 332, 245, C.dim);
    arrow(g, 538, 245, 632, 245, C.dim);
    TX(note, 480, 424, "Reconstruction is the only signal \u2014 no labels, no next sentences.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    return { update: function (t) {
      inp.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
      hid.setAttribute("opacity", ease(clamp(t * 3 - 0.7, 0, 1)));
      out.setAttribute("opacity", ease(clamp(t * 3 - 1.4, 0, 1)));
      note.setAttribute("opacity", ease(clamp(t * 3 - 2.0, 0, 1)));
    } };
  });
  /* ---------- scene 4: the ranking flips ---------- */
  step("The ranking flips: deep encoders lead supervised features, log-linear sums lead cosine space.", FOOTER, function (g) {
    var sup = S("g", {}, g), uns = S("g", {}, g), mid = S("g", {}, g), note = S("g", {}, g);
    var r1 = S("rect", { x: 80, y: 120, width: 380, height: 190, rx: 10, fill: "#141b23", stroke: C.violet, "stroke-width": 1.6 }, sup);
    TX(sup, 270, 152, "supervised winners", { "font-size": 17, fill: C.violet, "text-anchor": "middle", "font-weight": 700 });
    TX(sup, 270, 190, "SkipThought \u00b7 SUBJ 93.6", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
    TX(sup, 270, 220, "SkipThought \u00b7 TREC 92.2", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
    TX(sup, 270, 250, "SDAE \u00b7 MSRP F1 83.4", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
    TX(sup, 270, 284, "wins 3 of 6 datasets", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    var r2 = S("rect", { x: 500, y: 120, width: 380, height: 190, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.6 }, uns);
    TX(uns, 690, 152, "unsupervised winners", { "font-size": 17, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
    TX(uns, 690, 190, "FastSent \u00b7 SICK 0.61", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
    TX(uns, 690, 220, "CBOW \u00b7 STS overall 0.64", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
    TX(uns, 690, 250, "DictRep+embs \u00b7 WordNet 0.85", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
    TX(uns, 690, 284, "best on 4 of 6 STS domains", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    TX(mid, 480, 200, "\u2192", { "font-size": 40, fill: C.orange, "text-anchor": "middle" });
    TX(mid, 480, 236, "flip", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
    TX(note, 480, 360, "SkipThought's News correlation drops to 0.44 \u2014 its nonlinear decoder", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    TX(note, 480, 388, "hides the useful geometry from cosine distance.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    return { update: function (t) {
      sup.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
      uns.setAttribute("opacity", ease(clamp(t * 3 - 0.7, 0, 1)));
      mid.setAttribute("opacity", ease(clamp(t * 3 - 1.4, 0, 1)));
      note.setAttribute("opacity", ease(clamp(t * 3 - 2.0, 0, 1)));
    } };
  });

  /* ---------- scene 5: cost audit ---------- */
  step("Cost audit (Table 1): training hours per model on the same corpus.", FOOTER, function (g) {
    var bars = S("g", {}, g);
    var rows = [["SkipThought", 336, C.violet], ["S(D)AE", 72, C.blue], ["NMT", 72, C.blue], ["DictRep", 24, C.blue], ["CaptionRep", 24, C.blue], ["ParagraphVec", 4, C.blue], ["CBOW", 2, C.teal], ["FastSent", 2, C.teal]];
    var x0 = 268, maxw = 430, y0 = 124, step = 42, i;
    for (i = 0; i < rows.length; i++) {
      var y = y0 + i * step, w = Math.max(rows[i][1] / 336 * maxw, 6);
      TX(bars, x0 - 14, y + 20, rows[i][0], { "font-size": 14, fill: C.ink, "text-anchor": "end" });
      S("rect", { x: x0, y: y + 4, width: w, height: 24, rx: 5, fill: rows[i][2], opacity: 0.85 }, bars);
      TX(bars, x0 + w + 10, y + 22, rows[i][1] + " h", { "font-size": 14, fill: rows[i][2], "font-weight": 700 });
    }
    TX(g, 480, 470, "SkipThought costs 168x more than FastSent \u2014 for vectors of different quality per cohort.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    return { update: function (t) {
      bars.setAttribute("opacity", ease(clamp(t * 2, 0, 1)));
    } };
  });

  /* ---------- scene 6: headline ---------- */
  step("Headline: the best vector depends on which cohort you measure in.", FOOTER, function (g) {
    TX(g, 480, 160, "Same corpus. Same year. Different winners.", { "font-size": 22, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    TX(g, 480, 200, "Pick the model by what you will do with the vector, not by one benchmark.", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
    TX(g, 480, 260, "SkipThought tops classification features; FastSent and DictRep+embs", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    TX(g, 480, 288, "top relatedness \u2014 and FastSent gets there in two CPU hours.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    var counters = makeCounters(g, [
      { x: 150, c: C.violet, label: "SUBJ \u00b7 SkipThought" },
      { x: 380, c: C.blue, label: "MSRP F1 \u00b7 SDAE" },
      { x: 610, c: C.teal, label: "SICK \u00b7 FastSent" },
      { x: 840, c: C.orange, label: "train h \u00b7 FastSent" }]);
    counters.set(["93.6", "83.4", "0.61", "2"]);
    return { update: function (t) { counters.hide(ease(clamp(t * 2.5, 0, 1))); } };
  });  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Which sentence embedding wins?", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One 70m-sentence corpus, two cohorts: deep encoders win classification, log-linear sums win relatedness.",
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