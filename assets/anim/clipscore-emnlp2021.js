/* CLIPScore (EMNLP 2021) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/clipscore-emnlp2021.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, g);
    return ln;
  }
  function box(g, x, y, w, h, str, color, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: color || C.line, "stroke-width": 1.8 }, g);
    TX(g, x + w / 2, y + h / 2 + 5, str, { "font-size": fs || 14, fill: color || C.ink, "text-anchor": "middle" });
    return r;
  }

  /* fade-in helper: reveal children grouped by phase */
  function fade(items, t) {
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var e = ease((t - it.at) / 0.25);
      if (e < 0) e = 0;
      it.els.forEach(function (n) { n.setAttribute("opacity", e); });
      if (it.on) it.on(e);
    }
  }

  /* ---------- step 1: reference metrics compare words, not meaning ---------- */
  step("Reference metrics score WORD OVERLAP. A perfect caption with novel words is punished (top); a wrong caption that reuses reference words is rewarded (bottom).",
    "Flickr8K-Expert style examples from Figure 1 — humans 4/4 vs 1/4, n-gram metrics inverted.",
    function (g) {
      var L = [], R = [];
      panel(g, 40, 100, 430, 330, "Good caption, new words", C.teal);
      box(g, 60, 125, 150, 100, "[ snowboarder photo ]", C.blue, 13);
      box(g, 230, 125, 220, 62, "\u201CPerson snowboarding at a ski slope.\u201D", C.ink, 13);
      L.push({ at: 0.0, els: [g.lastChild] });
      var l1 = TX(g, 60, 265, "Humans 4/4", { fill: C.teal, "font-weight": 700 });
      var l2 = TX(g, 200, 265, "CLIPScore 74.0", { fill: C.teal, "font-weight": 700 });
      var l3 = TX(g, 60, 295, "BLEU-1 33.3  \u2717", { fill: C.red });
      var l4 = TX(g, 200, 295, "SPICE 0.0  \u2717", { fill: C.red });
      var l5 = TX(g, 60, 340, "The right words simply", {});
      var l6 = TX(g, 60, 362, "are not in the references,", {});
      var l7 = TX(g, 60, 384, "so n-gram overlap collapses.", {});
      L.push({ at: 0.25, els: [l1, l2, l3, l4] });
      L.push({ at: 0.45, els: [l5, l6, l7] });

      panel(g, 490, 100, 430, 330, "Familiar words, wrong meaning", C.orange);
      box(g, 510, 125, 150, 100, "[ dog in woods photo ]", C.blue, 13);
      box(g, 680, 125, 220, 62, "\u201CA grey dog walks on top of a fallen tree in the woods.\u201D", C.ink, 12);
      var r1 = TX(g, 510, 265, "Humans 1/4", { fill: C.red, "font-weight": 700 });
      var r2 = TX(g, 650, 265, "CLIPScore 37.4", { fill: C.orange, "font-weight": 700 });
      var r3 = TX(g, 510, 295, "BLEU-1 46.2  \u2713", { fill: C.teal });
      var r4 = TX(g, 650, 295, "CIDEr 10.3  \u2713", { fill: C.teal });
      var r5 = TX(g, 510, 340, "Every reference word is reused,", {});
      var r6 = TX(g, 510, 362, "so lexical metrics stay high", {});
      var r7 = TX(g, 510, 384, "even though humans reject it.", {});
      R.push({ at: 0.0, els: [g.lastChild] });
      R.push({ at: 0.3, els: [r1, r2, r3, r4] });
      R.push({ at: 0.5, els: [r5, r6, r7] });

      var ban = box(g, 240, 442, 480, 40, "n-gram metrics compare WORDS; humans compare MEANING", C.purple, 15);
      var banT = g.lastChild;
      return { update: function (t) { fade(L.concat(R), t); ban.setAttribute("opacity", ease((t - 0.7) / 0.25)); banT.setAttribute("opacity", ease((t - 0.7) / 0.25)); } };
    });

  /* ---------- step 2: CLIP's shared image-text space ---------- */
  step("CLIP was trained with InfoNCE on 400M web image-caption pairs to put matching image and text embeddings close in ONE space. CLIPScore freezes it and reads that geometry.",
    "Frozen ViT-B/32 vision tower + 12-layer BERT text tower; 86M params, no training in CLIPScore.",
    function (g) {
      var img = box(g, 60, 130, 170, 90, "[ image ]", C.blue, 15);
      var cap = box(g, 60, 260, 170, 70, "[ caption text ]", C.blue, 15);
      var vt = box(g, 300, 130, 190, 90, "ViT-B/32 vision (frozen)", C.teal, 14);
      var tt = box(g, 300, 260, 190, 70, "text tower (frozen)", C.teal, 14);
      var vv = TX(g, 540, 180, "v  (512-D unit vector)", { fill: C.ink, "font-size": 17, "font-weight": 700 });
      var cc = TX(g, 540, 300, "c  (512-D unit vector)", { fill: C.ink, "font-size": 17, "font-weight": 700 });
      var a1 = arrow(g, 230, 175, 300, 175, C.dim);
      var a2 = arrow(g, 230, 295, 300, 295, C.dim);
      var a3 = arrow(g, 490, 175, 530, 175, C.teal);
      var a4 = arrow(g, 490, 295, 530, 295, C.teal);
      var space = S("rect", { x: 640, y: 120, width: 270, height: 220, rx: 14, fill: "none", stroke: C.purple, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
      var st = TX(g, 660, 150, "shared space", { fill: C.purple, "font-size": 15, "font-weight": 700 });
      var dotV = S("circle", { cx: 720, cy: 220, r: 9, fill: C.teal }, g);
      var dotC = S("circle", { cx: 850, cy: 260, r: 9, fill: C.orange }, g);
      var link = S("line", { x1: 720, y1: 220, x2: 850, y2: 260, stroke: C.purple, "stroke-width": 2 }, g);
      var info = TX(g, 640, 380, "InfoNCE on 400M pairs made cos(c,v) meaningful", { fill: C.sub });
      var note = TX(g, 640, 405, "CLIPScore adds nothing: it only reads the angle", { fill: C.dim });
      var els1 = [img, cap, vt, tt, a1, a2, vv, cc];
      var els2 = [a3, a4, space, st, dotV, dotC, link];
      var els3 = [info, note];
      return { update: function (t) {
        fade([{ at: 0.0, els: els1 }, { at: 0.3, els: els2 }, { at: 0.6, els: els3 }], t);
        var e = ease((t - 0.3) / 0.4);
        dotC.setAttribute("cx", 850 - 60 * e);
        dotC.setAttribute("cy", 260 - 20 * e);
        link.setAttribute("x2", 850 - 60 * e);
        link.setAttribute("y2", 260 - 20 * e);
      } };
    });

  /* ---------- step 3: the three scoring operations ---------- */
  step("Score one pair in three operations: cosine of the two embeddings, clamp at 0, multiply by w = 2.5. A 0.31 cosine becomes 0.775; a 0.04 mismatch becomes 0.10.",
    "CLIP-S(c, v) = w \u00B7 max(cos(c, v), 0), w = 2.5 \u2014 the stretch is cosmetic: rankings are untouched.",
    function (g) {
      panel(g, 40, 100, 430, 200, "pair 1: on-image caption", C.teal);
      panel(g, 490, 100, 430, 200, "pair 2: mismatched caption", C.red);
      var c1 = TX(g, 60, 150, "cos(c, v) = 0.31", { fill: C.ink, "font-size": 18 });
      var c2 = TX(g, 60, 185, "max(cos, 0) = 0.31", { fill: C.sub });
      var c3 = TX(g, 60, 220, "0.31 \u00D7 2.5 =", { fill: C.sub });
      var c4 = TX(g, 60, 262, "CLIP-S = 0.775", { fill: C.teal, "font-size": 22, "font-weight": 800 });
      var d1 = TX(g, 510, 150, "cos(c, v) = 0.04", { fill: C.ink, "font-size": 18 });
      var d2 = TX(g, 510, 185, "max(cos, 0) = 0.04", { fill: C.sub });
      var d3 = TX(g, 510, 220, "0.04 \u00D7 2.5 =", { fill: C.sub });
      var d4 = TX(g, 510, 262, "CLIP-S = 0.10", { fill: C.red, "font-size": 22, "font-weight": 800 });
      var eq = box(g, 200, 330, 560, 46, "CLIP-S(c, v) = w \u00B7 max(cos(c, v), 0),   w = 2.5", C.purple, 17);
      var eqT = g.lastChild;
      var why = TX(g, 160, 415, "Observed cosines cluster in [0, ~0.4] and never go negative (Appendix B),", {});
      var why2 = TX(g, 160, 437, "so clamping loses nothing and \u00D72.5 maps the band toward [0, 1].", {});
      var neg = TX(g, 160, 470, "A negative cosine would mean CLIP sees no relation at all \u2014 scored as 0.", { fill: C.dim });
      return { update: function (t) {
        fade([
          { at: 0.0, els: [c1, c2, c3, c4] },
          { at: 0.3, els: [d1, d2, d3, d4] },
          { at: 0.55, els: [eq, eqT] },
          { at: 0.75, els: [why, why2, neg] }
        ], t);
      } };
    });

  /* ---------- step 4: corpus score and the benchmark wins ---------- */
  step("Average CLIP-S over all pairs of a corpus and you get a quality score. On Flickr8K-Expert it beats every reference metric; on 250 unseen personal photos it agrees with humans 86% of the time.",
    "Table 1: Kendall tau_c \u2014 CLIP-S 51.2, RefCLIP-S 53.0 vs SPICE 44.9, BERTScore 39.2; ~4K pairs/min on one GPU.",
    function (g) {
      panel(g, 40, 100, 560, 330, "Flickr8K-Expert  (Kendall tau_c, higher = better)", C.ink);
      var data = [
        ["BLEU-4", 30.8, C.dim], ["BERTScore", 39.2, C.dim], ["CIDEr", 43.9, C.dim],
        ["SPICE", 44.9, C.dim], ["CLIP-S", 51.2, C.teal], ["RefCLIP-S", 53.0, C.purple]
      ];
      var bars = [];
      for (var i = 0; i < data.length; i++) {
        var y = 150 + i * 44;
        var lab = TX(g, 60, y + 16, data[i][0], { fill: data[i][2], "font-size": 14 });
        var bw = S("rect", { x: 190, y: y, width: 0, height: 22, rx: 4, fill: data[i][2] }, g);
        var val = TX(g, 200, y + 16, "", { fill: C.ink, "font-size": 14, "font-weight": 700 });
        bars.push({ lab: lab, bw: bw, val: val, at: 0.05 + i * 0.12, w: data[i][1] * 6.4, v: data[i][1] });
      }
      panel(g, 630, 100, 290, 330, "Robustness", C.ink);
      var s1 = TX(g, 650, 150, "Unseen personal photos:", { fill: C.sub });
      var s2 = TX(g, 650, 175, "86% pairwise agreement", { fill: C.teal, "font-size": 18, "font-weight": 700 });
      var s3 = TX(g, 650, 200, "(humans: 93%, length: 72%)", { fill: C.dim });
      var s4 = TX(g, 650, 240, "MSCOCO system-level:", { fill: C.sub });
      var s5 = TX(g, 650, 265, "Spearman 0.69 / 0.74", { fill: C.teal, "font-size": 18, "font-weight": 700 });
      var s6 = TX(g, 650, 305, "Forward selection:", { fill: C.sub });
      var s7 = TX(g, 650, 330, "CLIP metrics picked first", { fill: C.purple, "font-size": 16, "font-weight": 700 });
      var s8 = TX(g, 650, 355, "on both corpora (Fig. 2)", { fill: C.dim });
      return { update: function (t) {
        for (var i = 0; i < bars.length; i++) {
          var b = bars[i];
          var e = ease((t - b.at) / 0.2);
          if (e < 0) e = 0;
          b.lab.setAttribute("opacity", e);
          b.bw.setAttribute("width", b.w * e);
          b.val.setAttribute("opacity", e);
          b.val.setAttribute("x", 196 + b.w * e);
          b.val.textContent = b.v.toFixed(1);
        }
        fade([{ at: 0.5, els: [s1, s2, s3] }, { at: 0.65, els: [s4, s5] }, { at: 0.8, els: [s6, s7, s8] }], t);
      } };
    });

  /* ---------- step 5: RefCLIP-S harmonic mean ---------- */
  step("When references exist, RefCLIP-S combines image alignment a with the best-reference score b via the harmonic mean 2ab/(a+b): excellence in one term cannot hide failure in the other.",
    "Pascal-50S mean accuracy 83.1 (best of 11); hallucinated-content 64.5 where CLIP-S alone gets 56.5.",
    function (g) {
      panel(g, 40, 100, 430, 190, "the two terms", C.ink);
      var ta = TX(g, 60, 150, "a = CLIP-S(candidate, image)", { fill: C.teal, "font-size": 16 });
      var tb = TX(g, 60, 180, "b = max over human refs", { fill: C.orange, "font-size": 16 });
      var tb2 = TX(g, 60, 202, "      CLIP-S(ref, image)", { fill: C.orange, "font-size": 16 });
      var hm = box(g, 60, 225, 390, 44, "RefCLIP-S = 2ab / (a + b)", C.purple, 18);
      var hmT = g.lastChild;
      panel(g, 500, 100, 420, 190, "why harmonic?", C.ink);
      var w1 = TX(g, 520, 150, "aligned but unfaithful:", { fill: C.sub });
      var w2 = TX(g, 520, 175, "a=0.9, b=0.2  \u2192  0.33  \u2717", { fill: C.red, "font-size": 16, "font-weight": 700 });
      var w3 = TX(g, 520, 210, "faithful but hallucinating:", { fill: C.sub });
      var w4 = TX(g, 520, 235, "a=0.2, b=0.9  \u2192  0.33  \u2717", { fill: C.red, "font-size": 16, "font-weight": 700 });
      var w5 = TX(g, 520, 268, "both moderate:  a=b=0.6  \u2192  0.60  \u2713", { fill: C.teal, "font-size": 16, "font-weight": 700 });
      var ex = TX(g, 60, 340, "Worked example (Table 4, Pascal-50S hallucinated content):", { fill: C.sub });
      var ex2 = TX(g, 60, 370, "CLIP-S alone 56.5   \u2192   RefCLIP-S 64.5   (mean 80.7 \u2192 83.1)", { fill: C.ink, "font-size": 17, "font-weight": 700 });
      var ex3 = TX(g, 60, 400, "The references act as a faithfulness anchor CLIP alone cannot provide.", { fill: C.dim });
      return { update: function (t) {
        fade([
          { at: 0.0, els: [ta, tb, tb2] },
          { at: 0.25, els: [hm, hmT] },
          { at: 0.45, els: [w1, w2] },
          { at: 0.6, els: [w3, w4] },
          { at: 0.72, els: [w5] },
          { at: 0.82, els: [ex, ex2, ex3] }
        ], t);
      } };
    });

  /* ---------- step 6: where it wins, where it loses ---------- */
  step("The case studies draw the boundary: CLIPScore wins whenever quality means image alignment, and loses whenever quality means reference style, exact wording, or fine-grained counts.",
    "Section 5: alt-text, Abstract-50S, personality captions, news summarization \u2014 read them before trusting any number.",
    function (g) {
      panel(g, 40, 100, 430, 300, "WINS  (alignment is the goal)", C.teal);
      var a1 = TX(g, 60, 150, "\u2713 Flickr8K-Expert 51.2 vs SPICE 44.9", { fill: C.teal });
      var a2 = TX(g, 60, 180, "\u2713 Pascal-50S mean 83.1, best of 11", { fill: C.teal });
      var a3 = TX(g, 60, 210, "\u2713 FOIL 87.2 at 1 or 4 references", { fill: C.teal });
      var a4 = TX(g, 60, 240, "\u2713 unseen photos 86% vs humans 93%", { fill: C.teal });
      var a5 = TX(g, 60, 270, "\u2713 forward selection picks it first", { fill: C.teal });
      panel(g, 500, 100, 420, 300, "LOSES  (reference style is the goal)", C.red);
      var b1 = TX(g, 520, 150, "\u2717 news: CLIP-S 65 vs METEOR 93", { fill: C.red });
      var b2 = TX(g, 520, 180, "\u2717 Abstract-50S: 68 vs CIDEr 79", { fill: C.red });
      var b3 = TX(g, 520, 210, "\u2717 personality: humans prefer the", { fill: C.red });
      var b4 = TX(g, 520, 232, "   engaging rewrite CLIP-S rejects", { fill: C.red });
      var b5 = TX(g, 520, 262, "\u2717 blind to counts / negation / space", { fill: C.red });
      var rule = box(g, 150, 425, 660, 44, "Use CLIP-S when no references exist; add RefCLIP-S or a lexical metric when style matters", C.purple, 15);
      var ruleT = g.lastChild;
      return { update: function (t) {
        fade([
          { at: 0.0, els: [a1, a2] },
          { at: 0.15, els: [a3, a4] },
          { at: 0.3, els: [a5] },
          { at: 0.45, els: [b1, b2] },
          { at: 0.6, els: [b3, b4] },
          { at: 0.72, els: [b5] },
          { at: 0.85, els: [rule, ruleT] }
        ], t);
      } };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();

    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.padding = "14px 14px 10px";
    root.style.fontFamily = "'Inter','Segoe UI',system-ui,sans-serif";

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%" }, null);
    root.appendChild(svg);

    TX(svg, 40, 54, "CLIPScore: score captions against the image, not against references", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A frozen CLIP cosine, clamped and rescaled, predicts human judgments better than any reference-based metric", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var stage = S("g", {}, svg);
    var scenes = STEPS.map(function (s) {
      var g = S("g", { display: "none" }, stage);
      var api = s.build(g, svg) || { update: function () {} };
      return { g: g, api: api, caption: s.caption, footer: s.footer };
    });

    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    root.appendChild(bar);
    function btn(label, color) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "min-height:44px;padding:0 18px;border-radius:10px;border:1px solid " + color +
        ";background:transparent;color:" + color + ";font-size:15px;font-weight:600;cursor:pointer;";
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "#3b82f6");
    var bPlay = btn("Pause", "#2dd4bf");
    var bNext = btn("Next ▶", "#3b82f6");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;font-size:14px;color:" + C.sub + ";line-height:1.45;";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:13px;color:" + C.dim + ";white-space:nowrap;";
    bar.appendChild(indTx);

    var idx = 0, t = 0, playing = true, last = 0, raf = 0;
    var DUR = 2600, HOLD = 500;
    var q = new URLSearchParams(location.search).get("step");
    if (q) { idx = clamp(parseInt(q, 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      capTx.textContent = scenes[idx].caption;
      footerTx.textContent = scenes[idx].footer;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = 0; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = 0; render(); };
    bPlay.onclick = function () { playing = !playing; last = 0; render(); };

    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.removeChild(root); el._pwaDestroy = null; };
    el.appendChild(root);
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();