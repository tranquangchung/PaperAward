/* PaperAward animation — mSDA (ICML 2012), id: msda-icml2012
   Engine: vanilla JS + inline SVG, no libraries. 6 scenes. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function makeCounters(parent, defs) {
    var out = [];
    for (var i = 0; i < defs.length; i++) {
      var d = defs[i];
      var vy = d.y !== undefined ? d.y : 442;
      var ly = d.ly !== undefined ? d.ly : 468;
      var v = TX(parent, d.x, vy, d.v0 || "", { "font-size": 38, "font-weight": 800, fill: d.c || C.ink, "text-anchor": "middle" });
      var l = TX(parent, d.x, ly, d.label, { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      out.push({ v: v, def: d });
    }
    return out;
  }
  function updateCounters(cs, t) {
    for (var i = 0; i < cs.length; i++) {
      var d = cs[i].def;
      if (d.to !== undefined) {
        var p = d.delay ? clamp((t - d.delay) / (1 - d.delay), 0, 1) : ease(t);
        cs[i].v.textContent = d.fmt(d.from + (d.to - d.from) * ease(p));
      }
    }
  }

  /* ---- Scene 1: the domain adaptation problem ---- */
  step("Reviews from Books (labeled) must teach a sentiment model for Electronics (unlabeled) - one of 12 transfer tasks.",
    "Train on Books, test on Electronics - 1 of the 12 small-benchmark tasks (Sec. 5.1).",
    function (g) {
      TX(g, 40, 128, "Scene 1 · two domains, one classifier", { "font-size": 20, "font-weight": 700, fill: C.ink });
      S("rect", { x: 40, y: 150, width: 300, height: 230, rx: 12, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 60, 182, "SOURCE · Books", { "font-size": 17, "font-weight": 700, fill: C.teal });
      TX(g, 60, 206, "2,000 labeled reviews", { "font-size": 14, fill: C.sub });
      var books = ["battery dies fast  (-)", "great kindle companion  (+)", "perfect gift  (+)"];
      for (var i = 0; i < books.length; i++) TX(g, 60, 240 + i * 30, books[i], { "font-size": 15, fill: C.ink });
      S("rect", { x: 620, y: 150, width: 300, height: 230, rx: 12, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 640, 182, "TARGET · Electronics", { "font-size": 17, "font-weight": 700, fill: C.orange });
      TX(g, 640, 206, "unlabeled reviews", { "font-size": 14, fill: C.sub });
      var elec = ["lens scratches easily  (?)", "megapixel count is low  (?)", "sharp photos  (?)"];
      for (var j = 0; j < elec.length; j++) TX(g, 640, 240 + j * 30, elec[j], { "font-size": 15, fill: C.ink });
      S("rect", { x: 405, y: 225, width: 150, height: 70, rx: 10, fill: "#182029", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 480, 255, "sentiment", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 277, "SVM", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      var a1 = S("line", { x1: 340, y1: 260, x2: 400, y2: 260, stroke: C.teal, "stroke-width": 2.5 }, g);
      S("polygon", { points: "400,254 412,260 400,266", fill: C.teal }, g);
      TX(g, 370, 246, "train", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      var a2 = S("line", { x1: 560, y1: 260, x2: 614, y2: 260, stroke: C.red, "stroke-width": 2.5 }, g);
      S("polygon", { points: "614,254 626,260 614,266", fill: C.red }, g);
      TX(g, 590, 246, "test", { "font-size": 13, fill: C.red, "text-anchor": "middle" });
      TX(g, 480, 340, "vocabulary shifts:", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 480, 362, "'kindle' vs 'lens', 'battery' vs 'pixel'", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 480, 415, "4 domains (B/D/E/K) · 12 tasks · 27,677 docs · 5,000 features", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      return { update: function (t) { a2.setAttribute("opacity", 0.45 + 0.55 * ease(t)); } };
    });

  /* ---- Scene 2: masking corruption ---- */
  step("Corrupt every review: zero each feature independently with probability p - then learn to reconstruct the clean one.",
    "Denoising autoencoder: reconstruct clean x from corrupted input (Eq. 1).",
    function (g) {
      TX(g, 40, 128, "Scene 2 · corrupt, then denoise", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 60, 170, "clean features x  (bag of words: 1 = word present)", { "font-size": 15, fill: C.sub });
      var words = ["kindle", "battery", "gift", "sharp", "lens", "cheap", "fast", "good"];
      var cells1 = [];
      for (var i = 0; i < 8; i++) {
        cells1.push(S("rect", { x: 60 + i * 62, y: 184, width: 54, height: 44, rx: 6, fill: C.teal, opacity: 0.75 }, g));
        TX(g, 87 + i * 62, 212, words[i], { "font-size": 12, fill: "#04231c", "text-anchor": "middle", "font-weight": 700 });
      }
      TX(g, 306, 268, "zero each cell independently, P(zero) = p", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 306, y1: 278, x2: 306, y2: 300, stroke: C.dim, "stroke-width": 2 }, g);
      S("polygon", { points: "300,300 306,312 312,300", fill: C.dim }, g);
      TX(g, 60, 340, "corrupted input  (masked cells are gone)", { "font-size": 15, fill: C.sub });
      var dead = [1, 3, 6];
      var cells2 = [];
      for (var j = 0; j < 8; j++) {
        var isDead = dead.indexOf(j) >= 0;
        var r = S("rect", { x: 60 + j * 62, y: 354, width: 54, height: 44, rx: 6, fill: isDead ? "#1a222c" : C.blue, opacity: 0.75 }, g);
        cells2.push({ r: r, isDead: isDead, w: TX(g, 87 + j * 62, 382, words[j], { "font-size": 12, "text-anchor": "middle", "font-weight": 700, fill: isDead ? C.dim : "#0a1622" }) });
      }
      TX(g, 640, 380, "goal:", { "font-size": 15, fill: C.sub });
      TX(g, 640, 404, "recover x from x-tilde", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      TX(g, 60, 440, "p is a meta-parameter, tuned by 5-fold CV on the labeled source data", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          for (var k = 0; k < cells2.length; k++) {
            var c = cells2[k];
            if (c.isDead) {
              var o = clamp((t - 0.3 - k * 0.08) * 4, 0, 1);
              c.r.setAttribute("opacity", 0.75 * o);
              c.w.setAttribute("opacity", o);
            }
          }
        }
      };
    });

  /* ---- Scene 3: SDA samples the noise, mSDA computes it ---- */
  step("SDA approximates the noisy loss by sampling and SGD; mSDA computes the expected loss exactly - same objective, zero sampling.",
    "Same optimum as SDA, computed exactly: 180x small set, 700x complete set (Sec. 5.1).",
    function (g) {
      TX(g, 40, 128, "Scene 3 · sampling vs exact expectation", { "font-size": 20, "font-weight": 700, fill: C.ink });
      S("rect", { x: 40, y: 150, width: 420, height: 240, rx: 12, fill: "none", stroke: C.red, "stroke-width": 2 }, g);
      TX(g, 60, 182, "SDA (Glorot et al. 2011)", { "font-size": 17, "font-weight": 700, fill: C.red });
      TX(g, 60, 208, "draw corrupted copies, take SGD steps", { "font-size": 14, fill: C.sub });
      var dots = [];
      for (var i = 0; i < 48; i++) {
        dots.push(S("circle", { cx: 80 + (i % 16) * 24, cy: 240 + ((i / 16) | 0) * 26, r: 6, fill: C.red, opacity: 0 }, g));
      }
      TX(g, 250, 350, "training: over 2 days (1 layer, complete set)", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      S("rect", { x: 500, y: 150, width: 420, height: 240, rx: 12, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 520, 182, "mSDA (this paper)", { "font-size": 17, "font-weight": 700, fill: C.teal });
      TX(g, 520, 208, "marginalize the noise analytically", { "font-size": 14, fill: C.sub });
      TX(g, 710, 262, "E-noise [ loss ]", { "font-size": 22, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 710, 292, "in closed form", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      var ok = TX(g, 710, 350, "training: about 5 minutes", { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var cs = makeCounters(g, [
        { x: 480, to: 700, from: 0, fmt: function (v) { return Math.round(v) + "x"; }, c: C.teal, label: "speedup vs SDA, complete set (1 layer)" }
      ]);
      return {
        update: function (t) {
          for (var k = 0; k < dots.length; k++) dots[k].setAttribute("opacity", clamp((t - k * 0.014) * 6, 0, 0.85));
          ok.setAttribute("opacity", clamp((t - 0.65) * 4, 0, 1));
          updateCounters(cs, t);
        }
      };
    });

  /* ---- Scene 4: the closed-form pipeline ---- */
  step("One pass, no gradient descent: pooled reviews give a Gram matrix, the noise moments follow from it, and one linear solve produces the layer.",
    "Moments computed from clean data alone - no sampling, no SGD (Eq. 4, 6-7, 9; Algorithm 1).",
    function (g) {
      TX(g, 40, 128, "Scene 4 · one linear solve per layer", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 40, 162, "input: reviews from ALL domains pooled (27,677 docs, small benchmark)", { "font-size": 15, fill: C.sub });
      var boxes = [
        { t1: "clean data X", t2: "all domains" },
        { t1: "S = X X-T", t2: "Gram matrix" },
        { t1: "E[P], E[Q]", t2: "moments, Eq. 6-7" },
        { t1: "W = E[P] E[Q]-1", t2: "solve, Eq. 4" },
        { t1: "h = tanh(W x)", t2: "output, Eq. 9" }
      ];
      var rects = [];
      for (var i = 0; i < 5; i++) {
        var x = 44 + i * 178;
        rects.push(S("rect", { x: x, y: 210, width: 158, height: 96, rx: 10, fill: "#182029", stroke: C.line, "stroke-width": 1.5 }, g));
        TX(g, x + 79, 250, boxes[i].t1, { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(g, x + 79, 276, boxes[i].t2, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        if (i < 4) {
          S("line", { x1: x + 160, y1: 258, x2: x + 176, y2: 258, stroke: C.dim, "stroke-width": 2 }, g);
          S("polygon", { points: (x + 176) + ",252 " + (x + 186) + ",258 " + (x + 176) + ",264", fill: C.dim }, g);
        }
      }
      TX(g, 480, 352, "independent masks factorize the noisy Gram matrix into survival probabilities x S", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 380, "cost: one O(d^3) solve per layer - minutes, not days", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      var win = S("rect", { x: 44, y: 204, width: 894, height: 108, rx: 12, fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      return {
        update: function (t) {
          var act = Math.min(4, Math.floor(t * 5.4));
          for (var k = 0; k < rects.length; k++) {
            rects[k].setAttribute("stroke", k <= act ? C.teal : C.line);
            rects[k].setAttribute("stroke-width", k === act ? 2.5 : 1.5);
          }
          win.setAttribute("opacity", clamp((t - 0.7) * 3, 0, 1));
        }
      };
    });

  /* ---- Scene 5: greedy stacking ---- */
  step("Stack l layers greedily: each closed-form layer trains on the previous layer's output; all layers are concatenated as features.",
    "Algorithm 2: run the same mDA solve l times; features = concat of all squashed layers.",
    function (g) {
      TX(g, 40, 128, "Scene 5 · greedy layer stacking", { "font-size": 20, "font-weight": 700, fill: C.ink });
      S("rect", { x: 44, y: 200, width: 90, height: 76, rx: 10, fill: "#182029", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 89, 234, "x", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 89, 256, "input", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var layers = [];
      for (var i = 0; i < 5; i++) {
        var x = 168 + i * 132;
        var r = S("rect", { x: x, y: 200, width: 112, height: 76, rx: 10, fill: "#182029", stroke: C.line, "stroke-width": 1.5 }, g);
        TX(g, x + 56, 232, "mSDA layer", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
        TX(g, x + 56, 254, "l = " + (i + 1), { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
        layers.push(r);
        S("line", { x1: x - 18, y1: 238, x2: x - 4, y2: 238, stroke: C.dim, "stroke-width": 2 }, g);
        S("polygon", { points: (x - 4) + ",232 " + (x + 6) + ",238 " + (x - 4) + ",244", fill: C.dim }, g);
      }
      var out = S("rect", { x: 828, y: 200, width: 90, height: 76, rx: 10, fill: "#182029", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 873, 230, "concat", { "font-size": 13, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(g, 873, 252, "[x,h1..h5]", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 810, y1: 238, x2: 824, y2: 238, stroke: C.dim, "stroke-width": 2 }, g);
      S("polygon", { points: "824,232 834,238 824,244", fill: C.dim }, g);
      TX(g, 480, 330, "same corruption probability p for every layer", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 360, "3 layers, complete set: about 14 min (230x over SDA)", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 388, "5 layers, small set: under 2 min (180x over SDA)", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 424, "one layer alone on 27,677 docs: under 25 seconds", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var k = 0; k < layers.length; k++) {
            var on = t > 0.12 + k * 0.15;
            layers[k].setAttribute("stroke", on ? C.teal : C.line);
          }
        }
      };
    });

  /* ---- Scene 6: headline result ---- */
  step("Complete Amazon benchmark - 380 tasks, 340,000+ reviews: stacked mSDA beats 1-layer SDA on transfer error while training ~700x faster.",
    "Speedups vs SDA: 180x (small) - 230x (full, 3 layers) - 700x (full, 1 layer), Figure 2.",
    function (g) {
      TX(g, 40, 128, "Scene 6 · transfer error, 380 tasks", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var data = [
        { name: "Baseline", v: 13.93, c: C.red },
        { name: "SDA l=1", v: 10.50, c: C.blue },
        { name: "mSDA l=1", v: 11.50, c: C.orange },
        { name: "mSDA l=3", v: 10.47, c: C.teal, op: 0.55 },
        { name: "mSDA l=5", v: 10.33, c: C.teal }
      ];
      var base = 400;
      var bars = [], vls = [];
      for (var i = 0; i < 5; i++) {
        var x = 90 + i * 96;
        var h = (data[i].v - 9.5) * 42;
        bars.push(S("rect", { x: x, y: base, width: 60, height: 0, fill: data[i].c, opacity: data[i].op !== undefined ? data[i].op : 0.9 }, g));
        vls.push(TX(g, x + 30, base - 10, data[i].v.toFixed(2) + "%", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        TX(g, x + 30, 422, data[i].name, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      }
      S("line", { x1: 70, y1: base, x2: 590, y2: base, stroke: C.line, "stroke-width": 2 }, g);
      var cs = makeCounters(g, [
        { x: 700, y: 190, ly: 216, to: 700, from: 0, fmt: function (v) { return Math.round(v) + "x"; }, c: C.teal, label: "faster than SDA" },
        { x: 850, y: 190, ly: 216, to: 380, from: 0, fmt: function (v) { return String(Math.round(v)); }, c: C.ink, label: "tasks averaged" }
      ]);
      var note1 = TX(g, 762, 280, "mSDA l=5 wins on accuracy:", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var note2 = TX(g, 762, 308, "10.33% vs 10.50% (SDA)", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var note3 = TX(g, 762, 352, "and it is still improving with", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var note4 = TX(g, 762, 374, "more layers and more features", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          for (var k = 0; k < bars.length; k++) {
            var p = ease(clamp((t - k * 0.09) / 0.55, 0, 1));
            var h = (data[k].v - 9.5) * 42 * p;
            bars[k].setAttribute("height", h.toFixed(1));
            bars[k].setAttribute("y", (base - h).toFixed(1));
            vls[k].setAttribute("y", (base - h - 10).toFixed(1));
            vls[k].setAttribute("opacity", p);
          }
          updateCounters(cs, t);
          var o = clamp((t - 0.7) * 4, 0, 1);
          note1.setAttribute("opacity", o); note2.setAttribute("opacity", o);
          note3.setAttribute("opacity", o); note4.setAttribute("opacity", o);
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "How mSDA trains autoencoders in closed form", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Marginalize the noise analytically · ICML 2012 · 10.33% transfer error at 700x speed", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var st = document.createElement("style");
    st.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(st);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();