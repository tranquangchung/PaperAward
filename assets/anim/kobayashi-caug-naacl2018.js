/* Kobayashi (arXiv 1805.06201, NAACL 2018) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/kobayashi-caug-naacl2018.js"></script>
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
var FOOTER = "Kobayashi (arXiv 1805.06201, NAACL 2018)";
  /* ---------- scene 1: synonyms vs cloze ---------- */
  step("Synonym swaps touch only a few words; a cloze LM proposes context-fit words.", FOOTER, function (g) {
    var L = S("g", {}, g), R = S("g", {}, g), note = S("g", {}, g);
    function chip(parent, x, y, w, label, col) {
      S("rect", { x: x, y: y, width: w, height: 36, rx: 7, fill: "#141b23", stroke: col, "stroke-width": 1.5 }, parent);
      TX(parent, x + w / 2, y + 24, label, { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    }
    S("rect", { x: 80, y: 122, width: 380, height: 212, rx: 10, fill: "#10161d", stroke: C.dim, "stroke-width": 1.5 }, L);
    TX(L, 270, 152, "WordNet synonym swap", { "font-size": 16, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
    chip(L, 96, 172, 56, "the", C.dim);
    chip(L, 164, 172, 104, "performers", C.orange);
    chip(L, 280, 172, 56, "are", C.dim);
    chip(L, 348, 172, 100, "fantastic", C.dim);
    TX(L, 270, 248, "a handful of substitutes per word;", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(L, 270, 272, "most positions stay untouched", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(L, 270, 310, "CNN avg: 77.50 vs 77.53 baseline", { "font-size": 14, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
    S("rect", { x: 500, y: 122, width: 380, height: 212, rx: 10, fill: "#10161d", stroke: C.teal, "stroke-width": 1.5 }, R);
    TX(R, 690, 152, "cloze LM substitution", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
    chip(R, 516, 172, 56, "the", C.dim);
    chip(R, 584, 172, 88, "? slot", C.orange);
    chip(R, 684, 172, 56, "are", C.dim);
    chip(R, 752, 172, 108, "fantastic", C.dim);
    chip(R, 516, 240, 118, "performances", C.teal);
    chip(R, 646, 240, 72, "films", C.teal);
    chip(R, 730, 240, 88, "movies", C.teal);
    chip(R, 830, 240, 36, "\u2026", C.teal);
    TX(R, 690, 312, "the slot is rewritten from context", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(note, 480, 392, "Synonyms barely move the average \u2014 context words fit the sentence instead.", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
    return { update: function (t) {
      L.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
      R.setAttribute("opacity", ease(clamp(t * 3 - 0.8, 0, 1)));
      note.setAttribute("opacity", ease(clamp(t * 3 - 1.6, 0, 1)));
    } };
  });

  /* ---------- scene 2: cloze slot ---------- */
  step("A bi-directional LM scores the whole vocabulary for each masked slot.", FOOTER, function (g) {
    function chip(parent, x, y, w, label, col) {
      S("rect", { x: x, y: y, width: w, height: 38, rx: 7, fill: "#141b23", stroke: col, "stroke-width": 1.5 }, parent);
      TX(parent, x + w / 2, y + 25, label, { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    }
    var top = S("g", {}, g), lm = S("g", {}, g), bot = S("g", {}, g), note = S("g", {}, g);
    chip(top, 250, 122, 56, "the", C.dim);
    S("rect", { x: 318, y: 122, width: 104, height: 38, rx: 7, fill: "#141b23", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "5 4" }, top);
    TX(top, 370, 147, "____", { "font-size": 15, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
    chip(top, 434, 122, 56, "are", C.dim);
    chip(top, 502, 122, 108, "fantastic", C.dim);
    arrow(lm, 370, 168, 370, 202, C.dim);
    S("rect", { x: 290, y: 206, width: 380, height: 78, rx: 10, fill: "#141b23", stroke: C.violet, "stroke-width": 1.6 }, lm);
    TX(lm, 480, 238, "bi-directional LSTM language model", { "font-size": 16, fill: C.violet, "text-anchor": "middle", "font-weight": 700 });
    TX(lm, 480, 266, "p( \u00b7 | S \\ {w_i} )  \u2014 cloze objective", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
    arrow(bot, 480, 288, 480, 318, C.dim);
    chip(bot, 150, 324, 130, "performances", C.teal);
    chip(bot, 296, 324, 78, "films", C.teal);
    chip(bot, 390, 324, 94, "movies", C.teal);
    chip(bot, 500, 324, 98, "stories", C.teal);
    chip(bot, 614, 324, 40, "\u2026", C.teal);
    TX(note, 480, 416, "Both directions fix what fits; only the masked slot is rewritten.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    return { update: function (t) {
      top.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
      lm.setAttribute("opacity", ease(clamp(t * 3 - 0.7, 0, 1)));
      bot.setAttribute("opacity", ease(clamp(t * 3 - 1.4, 0, 1)));
      note.setAttribute("opacity", ease(clamp(t * 3 - 2.0, 0, 1)));
    } };
  });

  /* ---------- scene 3: temperature ---------- */
  step("Temperature is the strength knob: greedy at zero, uniform at infinity.", FOOTER, function (g) {
    var f = S("g", {}, g), lo = S("g", {}, g), hi = S("g", {}, g), note = S("g", {}, g);
    S("rect", { x: 320, y: 116, width: 320, height: 50, rx: 10, fill: "#141b23", stroke: C.violet, "stroke-width": 1.6 }, f);
    TX(f, 480, 148, "p_\u03c4(v)  \u221d  p(v) ^ (1/\u03c4)", { "font-size": 20, fill: C.violet, "text-anchor": "middle", "font-weight": 700 });
    function bars(parent, x0, heights, col) {
      var i, base = 372;
      for (i = 0; i < heights.length; i++) {
        S("rect", { x: x0 + i * 52, y: base - heights[i], width: 38, height: heights[i], rx: 4, fill: col, opacity: 0.85 }, parent);
      }
    }
    TX(lo, 236, 200, "\u03c4 \u2192 0 : top-1", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
    bars(lo, 148, [120, 10, 8, 8, 8], C.teal);
    TX(lo, 236, 396, "always samples the best word", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(hi, 724, 200, "\u03c4 \u2192 \u221e : uniform", { "font-size": 16, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
    bars(hi, 636, [46, 46, 46, 46, 46], C.orange);
    TX(hi, 724, 396, "any word is equally likely", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 400, 166, 280, 182, C.dim);
    arrow(g, 560, 166, 680, 182, C.dim);
    TX(note, 480, 440, "\u03c4 and the replacement probability are grid-searched per task on the validation set.", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
    return { update: function (t) {
      f.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
      lo.setAttribute("opacity", ease(clamp(t * 3 - 0.7, 0, 1)));
      hi.setAttribute("opacity", ease(clamp(t * 3 - 1.4, 0, 1)));
      note.setAttribute("opacity", ease(clamp(t * 3 - 2.0, 0, 1)));
    } };
  });
  /* ---------- scene 4: label conditioning ---------- */
  step("Condition the LM on the label and substitutions can never flip it.", FOOTER, function (g) {
    var pos = S("g", {}, g), mid = S("g", {}, g), neg = S("g", {}, g), note = S("g", {}, g);
    function chip(parent, x, y, w, label, col) {
      S("rect", { x: x, y: y, width: w, height: 34, rx: 6, fill: "#141b23", stroke: col, "stroke-width": 1.4 }, parent);
      TX(parent, x + w / 2, y + 22, label, { "font-size": 13, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    }
    TX(pos, 150, 146, "label +", { "font-size": 16, fill: C.teal, "font-weight": 700 });
    chip(pos, 370, 124, 84, "funny", C.teal);
    chip(pos, 466, 124, 92, "honest", C.teal);
    chip(pos, 570, 124, 74, "good", C.teal);
    chip(pos, 656, 124, 124, "entertaining", C.teal);
    TX(pos, 830, 146, "for \u201cfantastic\u201d", { "font-size": 12, fill: C.dim });
    chip(mid, 250, 196, 56, "the", C.dim);
    chip(mid, 318, 196, 88, "actors", C.dim);
    chip(mid, 418, 196, 56, "are", C.dim);
    chip(mid, 486, 196, 108, "fantastic", C.orange);
    TX(mid, 680, 219, "the original sentence", { "font-size": 12, fill: C.dim });
    TX(neg, 150, 312, "label \u2212", { "font-size": 16, fill: C.red, "font-weight": 700 });
    chip(neg, 370, 290, 74, "tired", C.red);
    chip(neg, 456, 290, 122, "forgettable", C.red);
    chip(neg, 590, 290, 62, "bad", C.red);
    chip(neg, 664, 290, 66, "dull", C.red);
    TX(neg, 830, 312, "for \u201cfantastic\u201d", { "font-size": 12, fill: C.dim });
    arrow(pos, 480, 162, 500, 190, C.teal);
    arrow(neg, 480, 284, 500, 236, C.red);
    TX(note, 480, 372, "p_\u03c4( \u00b7 | y, S \\ {w_i} ): the label y is embedded and concatenated into the LM.", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
    TX(note, 480, 402, "\u201cthe\u201d can even become \u201cno\u201d under the negative label \u2014 still label-compatible.", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    return { update: function (t) {
      pos.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
      mid.setAttribute("opacity", ease(clamp(t * 3 - 0.6, 0, 1)));
      neg.setAttribute("opacity", ease(clamp(t * 3 - 1.2, 0, 1)));
      note.setAttribute("opacity", ease(clamp(t * 3 - 1.8, 0, 1)));
    } };
  });

  /* ---------- scene 5: pipeline ---------- */
  step("Pipeline: pretrain once, add a label head, fine-tune per task, augment live.", FOOTER, function (g) {
    var flow = S("g", {}, g), det = S("g", {}, g), cls = S("g", {}, g), note = S("g", {}, g);
    var boxes = [["WikiText-103", "bi-LSTM LM", "pretrained"],
                 ["conditional head", "label y \u2295 hidden", "feed-forward layer"],
                 ["fine-tune", "per dataset", "LM + head jointly"],
                 ["augment live", "while the classifier", "trains"]];
    var i;
    for (i = 0; i < 4; i++) {
      var x = 50 + i * 226;
      S("rect", { x: x, y: 122, width: 190, height: 76, rx: 10, fill: "#141b23", stroke: i === 3 ? C.teal : C.violet, "stroke-width": 1.5 }, flow);
      TX(flow, x + 95, 150, boxes[i][0], { "font-size": 15, fill: i === 3 ? C.teal : C.violet, "text-anchor": "middle", "font-weight": 700 });
      TX(flow, x + 95, 172, boxes[i][1], { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
      TX(flow, x + 95, 190, boxes[i][2], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      if (i < 3) arrow(flow, x + 194, 160, x + 222, 160, C.dim);
    }
    S("rect", { x: 280, y: 240, width: 400, height: 46, rx: 9, fill: "#141b23", stroke: C.blue, "stroke-width": 1.5 }, cls);
    TX(cls, 480, 269, "classifier: CNN (Kim) or single-layer LSTM", { "font-size": 14, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
    arrow(cls, 480, 202, 480, 234, C.dim);
    TX(det, 480, 330, "One substitute per position per update; each word is replaced with probability p.", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
    TX(det, 480, 360, "Adam \u00b7 dropout \u00b7 early stopping \u00b7 8 seeds", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(note, 480, 410, "Validation = dev set, or 10% of train where none exists; \u03c4 and p tuned there.", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    return { update: function (t) {
      flow.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
      cls.setAttribute("opacity", ease(clamp(t * 3 - 0.8, 0, 1)));
      det.setAttribute("opacity", ease(clamp(t * 3 - 1.5, 0, 1)));
      note.setAttribute("opacity", ease(clamp(t * 3 - 2.0, 0, 1)));
    } };
  });

  /* ---------- scene 6: headline ---------- */
  step("Headline: context augmentation wins; synonyms do not.", FOOTER, function (g) {
    TX(g, 480, 156, "Replace words with context \u2014 and keep the label honest.", { "font-size": 22, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    TX(g, 480, 196, "Label-conditional cloze sampling lifts both classifier families over six tasks.", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
    TX(g, 480, 252, "Averages over SST5, SST2, Subj, MPQA, RT, TREC \u2014 eight seeds each (Table 1).", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    var counters = makeCounters(g, [
      { x: 150, c: C.violet, label: "CNN avg \u00b7 w/ label" },
      { x: 380, c: C.blue, label: "RNN avg \u00b7 w/ label" },
      { x: 610, c: C.orange, label: "CNN avg \u00b7 synonyms" },
      { x: 840, c: C.teal, label: "benchmarks" }]);
    counters.set(["78.20", "77.83", "77.50", "6"]);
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
    TX(svg, 40, 54, "Context-aware data augmentation", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Replace words with label-conditioned cloze samples - beats synonyms on six classification sets.",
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