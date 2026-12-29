/* Recurrent Continuous Translation Models (Kalchbrenner & Blunsom - EMNLP 2013) - 6 scenes.
   All numbers from the paper (ACL D13-1176): Tables 1-4, Figures 1-3, Sections 2-5. */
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
  /* ---- scene 1: the problem ---- */
  step("Phrase-based SMT counts every surface phrase pair separately; this paper replaces counts with vectors.",
    "Setup: English-French WMT newswire, 144,953 training pairs, vocabularies 25,403 / 34,831.",
    function (g) {
      heading(g, "The problem: phrase tables are sparse, meaning is not");
      var left = card(g, 60, 140, 400, 150, C.red, "Phrase-based SMT", [
        "every surface phrase pair counted separately",
        "rare and unseen pairs share no weight",
        "latent alignments estimated separately",
        "domain adaptation: counts do not transfer"
      ]);
      var right = card(g, 500, 140, 400, 150, C.teal, "This paper: continuous", [
        "words, phrases, sentences -> vectors",
        "no phrase table, no alignment model",
        "one differentiable source -> target map",
        "trained by maximum likelihood, no search"
      ]);
      arrow(g, 466, 215, 494, 215, C.teal);
      var note = TX(g, 480, 360, "Goal: score a whole French sentence as a product of word probabilities.", { fill: C.dim, "font-size": 15, "text-anchor": "middle" });
      return { update: function (t) {
        left.setAttribute("opacity", ease(clamp(t / 0.4, 0, 1)));
        right.setAttribute("opacity", ease(clamp((t - 0.3) / 0.4, 0, 1)));
        note.setAttribute("opacity", ease(clamp((t - 0.6) / 0.4, 0, 1)));
      } };
    });

  /* ---- scene 2: the recurrent LM ---- */
  step("The generator is a recurrent LM: a hidden state is refreshed by each word and emits the next-word distribution.",
    "Fig. 1: the RLM cell and its unravelling to depth 3; output softmax over 34,831 French words.",
    function (g) {
      heading(g, "The target generator: a recurrent language model");
      TX(g, 480, 162, "h(i+1) = σ(R·h(i) + I·v(f(i+1)))", { fill: C.ink, "font-size": 19, "text-anchor": "middle", "font-weight": 600 });
      var hs = [];
      var xs = [240, 480, 720];
      for (var i = 0; i < 3; i++) {
        var hg = S("g", null, g);
        S("circle", { cx: xs[i], cy: 280, r: 30, fill: "#141a22", stroke: C.blue, "stroke-width": 2 }, hg);
        TX(hg, xs[i], 286, "h" + (i + 1), { fill: C.ink, "font-size": 15, "font-weight": 600, "text-anchor": "middle" });
        hs.push(hg);
      }
      arrow(g, 272, 268, 448, 268, C.blue);
      arrow(g, 512, 268, 688, 268, C.blue);
      TX(g, 360, 252, "· R", { fill: C.dim, "font-size": 14 });
      TX(g, 600, 252, "· R", { fill: C.dim, "font-size": 14 });
      arrow(g, 240, 372, 240, 316, C.teal);
      arrow(g, 480, 372, 480, 316, C.teal);
      arrow(g, 720, 372, 720, 316, C.teal);
      TX(g, 240, 398, "v(f1)", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
      TX(g, 480, 398, "v(f2)", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
      TX(g, 720, 398, "v(f3)", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
      arrow(g, 480, 246, 480, 208, C.orange);
      var out = TX(g, 480, 196, "o = O·h  ->  softmax", { fill: C.orange, "font-size": 14, "text-anchor": "middle" });
      return { update: function (t) {
        for (var i = 0; i < 3; i++) hs[i].setAttribute("opacity", ease(clamp((t - 0.15 * i) / 0.3, 0, 1)));
        out.setAttribute("opacity", ease(clamp((t - 0.6) / 0.4, 0, 1)));
      } };
    });

  /* ---- scene 3: the CSM pyramid ---- */
  step("The source encoder stacks 1-D convolutions over word vectors; each layer widens context until one vector remains.",
    "Fig. 2: CSM over 'the cat sat on the mat' - kernels K2, K3 merge adjacent columns, top matrix L3 gives e.",
    function (g) {
      heading(g, "The source encoder: convolutional sentence model");
      var words = ["the", "cat", "sat", "on", "the", "mat"];
      var bx = [230, 330, 430, 530, 630, 730];
      var bottom = S("g", null, g);
      for (var i = 0; i < 6; i++) {
        S("rect", { x: bx[i] - 42, y: 400, width: 84, height: 32, rx: 6, fill: "#141a22", stroke: C.line, "stroke-width": 1.5 }, bottom);
        TX(bottom, bx[i], 421, words[i], { fill: C.ink, "font-size": 14, "text-anchor": "middle" });
      }
      var mid = S("g", null, g), mx = [280, 430, 580, 730];
      for (var j = 0; j < 4; j++) {
        S("rect", { x: mx[j] - 50, y: 310, width: 100, height: 32, rx: 6, fill: "#141a22", stroke: C.blue, "stroke-width": 1.5 }, mid);
        TX(mid, mx[j], 331, "K2 layer", { fill: C.sub, "font-size": 12.5, "text-anchor": "middle" });
      }
      var top = S("g", null, g), tx2 = [355, 605];
      for (var k = 0; k < 2; k++) {
        S("rect", { x: tx2[k] - 60, y: 220, width: 120, height: 32, rx: 6, fill: "#141a22", stroke: C.orange, "stroke-width": 1.5 }, top);
        TX(top, tx2[k], 241, "K3 layer", { fill: C.sub, "font-size": 12.5, "text-anchor": "middle" });
      }
      var apex = node(g, 480, 160, 20, "e", C.teal);
      var mapB = [0, 0, 1, 2, 2, 3];
      for (var a = 0; a < 6; a++) arrow(bottom, bx[a], 400, mx[mapB[a]], 342, C.dim);
      var mapM = [0, 0, 1, 1];
      for (var b = 0; b < 4; b++) arrow(mid, mx[b], 310, tx2[mapM[b]], 252, C.dim);
      arrow(top, 355, 220, 468, 176, C.dim);
      arrow(top, 605, 220, 492, 176, C.dim);
      TX(g, 120, 330, "K2", { fill: C.blue, "font-size": 15 });
      TX(g, 120, 240, "K3", { fill: C.orange, "font-size": 15 });
      TX(g, 120, 420, "v(f)", { fill: C.sub, "font-size": 15 });
      TX(g, 840, 420, "6 word vectors", { fill: C.dim, "font-size": 13, "text-anchor": "middle" });
      return { update: function (t) {
        bottom.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
        mid.setAttribute("opacity", ease(clamp((t - 0.25) / 0.3, 0, 1)));
        top.setAttribute("opacity", ease(clamp((t - 0.5) / 0.3, 0, 1)));
        apex.setAttribute("opacity", ease(clamp((t - 0.7) / 0.3, 0, 1)));
      } };
    });

  /* ---- scene 4: two ways to condition ---- */
  step("RCTM I adds one global bias; RCTM II adds a position-matched local vector per step plus a Poisson length.",
    "Fig. 3: arrows are full matrix transforms, lines are per-column vector transforms.",
    function (g) {
      heading(g, "Two ways to condition the generator");
      var c1 = card(g, 60, 140, 400, 150, C.blue, "RCTM I - global bias", [
        "s = S·csm(e) added at every step",
        "one gist vector steers all positions",
        "models P(f | e)",
        "perplexity 143/134/140/142 (09-12)"
      ]);
      var c2 = card(g, 500, 140, 400, 172, C.teal, "RCTM II - local columns", [
        "cgm(e,4): each column = 4-gram summary",
        "icgm expands to one vector per position",
        "step i adds S·F(:,i+1), position-matched",
        "length m ~ Poisson(lambda·k)",
        "perplexity 86/77/76/77 (09-12)"
      ]);
      var eng = ["the", "patient", "is", "sick"], fr = ["le", "patient", "est", "malade"];
      var xs = [170, 310, 450, 590];
      var dia = S("g", null, g);
      for (var i = 0; i < 4; i++) {
        S("rect", { x: xs[i] - 45, y: 350, width: 90, height: 30, rx: 6, fill: "#141a22", stroke: C.line, "stroke-width": 1.5 }, dia);
        TX(dia, xs[i], 370, eng[i], { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
        S("rect", { x: xs[i] - 45, y: 440, width: 90, height: 30, rx: 6, fill: "#141a22", stroke: C.teal, "stroke-width": 1.5 }, dia);
        TX(dia, xs[i], 460, fr[i], { fill: C.ink, "font-size": 13, "text-anchor": "middle" });
        arrow(dia, xs[i], 382, xs[i], 436, C.teal);
      }
      TX(dia, 790, 400, "each French word reads", { fill: C.dim, "font-size": 13.5, "text-anchor": "middle" });
      TX(dia, 790, 422, "its own English window:", { fill: C.dim, "font-size": 13.5, "text-anchor": "middle" });
      TX(dia, 790, 444, "a soft alignment", { fill: C.teal, "font-size": 13.5, "text-anchor": "middle" });
      return { update: function (t) {
        c1.setAttribute("opacity", ease(clamp(t / 0.35, 0, 1)));
        c2.setAttribute("opacity", ease(clamp((t - 0.2) / 0.35, 0, 1)));
        dia.setAttribute("opacity", ease(clamp((t - 0.5) / 0.4, 0, 1)));
      } };
    });

  /* ---- scene 5: perplexity bars ---- */
  step("Perplexity on WMT-NT 2009 (lower is better): the continuous models beat every alignment-based baseline.",
    "Table 1: same ordering on 2010-2012 - RCTM II 77/76/77 vs FA-IBM 2 146/135/144.",
    function (g) {
      heading(g, "Perplexity on gold WMT newswire translations");
      var rows = [
        ["KN-5 (5-gram)", 218, C.dim],
        ["IBM 1", 207, C.dim],
        ["RLM (no source)", 178, C.blue],
        ["FA-IBM 2", 153, C.orange],
        ["RCTM I", 143, C.orange],
        ["RCTM II", 86, C.teal]
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 168 + i * 52;
        TX(g, 60, y + 16, rows[i][0], { fill: C.sub, "font-size": 14 });
        bars.push(hbar(g, 280, y, 500, 22, rows[i][2], "", String(rows[i][1])));
      }
      return { update: function (t) {
        var f = ease(clamp(t / 0.7, 0, 1));
        for (var i = 0; i < bars.length; i++) bars[i].set(f * rows[i][1] / 220, f >= 1);
      } };
    });

  /* ---- scene 6: headline ---- */
  step("Stress tests and rescoring show what the gain is made of - and that one continuous model matches a 12-feature stack.",
    "Tables 1, 2 and 4: the headline numbers of Recurrent Continuous Translation Models.",
    function (g) {
      heading(g, "What the gain is made of");
      var c1 = card(g, 60, 140, 400, 120, C.orange, "Stress test (Table 2)", [
        "shuffle the English word order:",
        "perplexity 86 -> 174 on WMT-NT 2009",
        "source order carries much of the signal"
      ]);
      var c2 = card(g, 500, 140, 400, 120, C.teal, "Rescoring cdec 1000-best", [
        "RCTM II + WP: 19.8/21.1/22.5/21.7 BLEU",
        "cdec, 12 features: 19.9/21.2/22.6/21.8",
        "one continuous model = full feature stack"
      ]);
      var h1 = TX(g, 480, 330, "43% lower perplexity than alignment-based SMT", { fill: C.ink, "font-size": 25, "font-weight": 800, "text-anchor": "middle" });
      var h2 = TX(g, 480, 372, "No alignments. No phrase tables. Just vectors.", { fill: C.teal, "font-size": 18, "text-anchor": "middle", "font-weight": 600 });
      var h3 = TX(g, 480, 410, "Kalchbrenner & Blunsom, EMNLP 2013 - a root of neural machine translation.", { fill: C.dim, "font-size": 14, "text-anchor": "middle" });
      return { update: function (t) {
        c1.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
        c2.setAttribute("opacity", ease(clamp((t - 0.15) / 0.3, 0, 1)));
        h1.setAttribute("opacity", ease(clamp((t - 0.4) / 0.25, 0, 1)));
        h2.setAttribute("opacity", ease(clamp((t - 0.6) / 0.25, 0, 1)));
        h3.setAttribute("opacity", ease(clamp((t - 0.8) / 0.2, 0, 1)));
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
    TX(svg, 40, 54, "Recurrent Continuous Translation Models", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Kalchbrenner & Blunsom, EMNLP 2013 - translating sentence-to-sentence with continuous vectors; no alignments, no phrase tables.",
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