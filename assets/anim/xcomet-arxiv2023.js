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
  function lerp(a, b, t) { return a + (b - a) * t; }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    var col2 = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var bx = x2 - 12 * ux, by = y2 - 12 * uy;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col2, "stroke-width": 2 }, ag);
    var px = -uy, py = ux;
    S("path", { d: "M " + x2 + " " + y2 + " L " + (bx + 5 * px) + " " + (by + 5 * py) + " L " + (bx - 5 * px) + " " + (by - 5 * py) + " Z", fill: col2 }, ag);
    return ag;
  }
  function chip(g, x, y, w, h, label, col) {
    var gg = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "none", stroke: col || C.line, "stroke-width": 2 }, gg);
    TX(gg, x + w / 2, y + h / 2 + 5, label, { "font-size": 14, fill: col || C.sub, "text-anchor": "middle", "font-weight": 700 });
    return gg;
  }
  function head(g, s) { TX(g, 40, 128, s, { "font-size": 22, "font-weight": 800, fill: C.ink }); }
  step("xCOMET takes source, translation and reference and returns a score plus word-level error spans.", "Section 1: Figure 1.", function (g) {
    head(g, "A score you can audit");
    S("rect", { x: 40, y: 158, width: 250, height: 50, rx: 6, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 54, 178, "source", { "font-size": 12, fill: C.blue, "font-weight": 700 });
    TX(g, 54, 196, "Boris Johnson teeters on edge...", { "font-size": 12 });
    S("rect", { x: 40, y: 218, width: 250, height: 50, rx: 6, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 54, 238, "translation", { "font-size": 12, fill: C.teal, "font-weight": 700 });
    TX(g, 54, 256, "Boris Johnson ist bei Tory-...", { "font-size": 12 });
    S("rect", { x: 40, y: 278, width: 250, height: 50, rx: 6, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 54, 298, "reference", { "font-size": 12, fill: C.orange, "font-weight": 700 });
    TX(g, 54, 316, "Boris Johnsons Beliebtheit bei...", { "font-size": 12 });
    arrow(g, 300, 230, 356, 230, C.dim);
    S("rect", { x: 366, y: 204, width: 170, height: 52, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 396, 226, "xCOMET", { "font-size": 16, fill: C.ink, "font-weight": 800 });
    TX(g, 386, 244, "XLM-R XL / XXL", { "font-size": 11 });
    arrow(g, 546, 216, 606, 190, C.dim);
    arrow(g, 546, 246, 606, 292, C.dim);
    chip(g, 616, 168, 220, 44, "sentence score  45.68", C.teal);
    TX(g, 616, 252, "error spans:", { "font-size": 13, fill: C.ink, "font-weight": 700 });
    chip(g, 616, 262, 150, 28, "ist bei - CRIT", C.red);
    chip(g, 616, 296, 176, 28, "Abgeordneten - MAJ", C.orange);
    var n1 = TX(g, 616, 346, "völlig in der Gunst - CRIT", { "font-size": 13, fill: C.red, "font-weight": 700 });
    var n2 = TX(g, 616, 372, "spans aggregate to an MQM score: 0.00", { "font-size": 13 });
    var n3 = TX(g, 40, 386, "the score says how bad; the spans say where and how badly", { "font-size": 13 });
    chip(g, 40, 430, 880, 44, "ONE MODEL OUTPUTS A SCORE AND THE SPANS THAT EXPLAIN IT.", C.teal);
    return {
      update: function (t) {
        n1.setAttribute("opacity", clamp(t * 3 - 0.6, 0, 1));
        n2.setAttribute("opacity", clamp(t * 3 - 0.9, 0, 1));
        n3.setAttribute("opacity", clamp(t * 2 - 1.1, 0, 1));
      }
    };
  });
  step("One encoder feeds two heads: a pooled sentence scorer and a per-subword severity tagger.", "Section 4.1: Figure 2.", function (g) {
    head(g, "Unified input, two heads");
    S("rect", { x: 40, y: 158, width: 520, height: 40, rx: 6, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 56, 183, "[cls]  translation  <s> src </s> <s> ref </s>", { "font-size": 14, fill: C.ink });
    arrow(g, 300, 206, 300, 228, C.dim);
    S("rect", { x: 150, y: 236, width: 300, height: 44, rx: 8, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
    TX(g, 216, 263, "XLM-R encoder", { "font-size": 15, fill: C.ink, "font-weight": 700 });
    arrow(g, 220, 288, 150, 316, C.dim);
    arrow(g, 380, 288, 560, 316, C.dim);
    S("rect", { x: 40, y: 324, width: 330, height: 52, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 56, 346, "pool([cls]) -> feed-forward", { "font-size": 13, fill: C.ink, "font-weight": 700 });
    TX(g, 56, 366, "sentence score  y_sl_hat", { "font-size": 13 });
    S("rect", { x: 430, y: 324, width: 410, height: 52, rx: 6, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
    TX(g, 446, 346, "translation subwords -> linear layer", { "font-size": 13, fill: C.ink, "font-weight": 700 });
    TX(g, 446, 366, "severity per piece: ok / min / maj / crit", { "font-size": 13 });
    var n1 = TX(g, 620, 180, "three passes:", { "font-size": 13, fill: C.ink, "font-weight": 700 });
    var n2 = TX(g, 620, 200, "src / ref / src+ref", { "font-size": 13 });
    var n3 = TX(g, 620, 220, "one loss each (Eq. 4)", { "font-size": 13 });
    var n4 = TX(g, 40, 402, "adjacent error subwords group into spans; a span takes its most severe tag", { "font-size": 13 });
    chip(g, 40, 430, 880, 44, "SOURCE, REFERENCE, OR BOTH - ONE SET OF WEIGHTS SERVES ALL MODES.", C.blue);
    return {
      update: function (t) {
        n1.setAttribute("opacity", clamp(t * 3 - 0.4, 0, 1));
        n2.setAttribute("opacity", clamp(t * 3 - 0.6, 0, 1));
        n3.setAttribute("opacity", clamp(t * 3 - 0.8, 0, 1));
        n4.setAttribute("opacity", clamp(t * 2 - 1.1, 0, 1));
      }
    };
  });
  step("Training runs in three phases: abundant DA scores, then MQM spans, then clean data plus hallucinations.", "Section 4.4: curriculum.", function (g) {
    head(g, "Curriculum: scores, then spans, then sharpen");
    var ph = [
      { x: 40, t: "Phase I", l1: "DA ~1M samples", l2: "36 language pairs", l3: "sentence-level emphasis", col: C.teal },
      { x: 330, t: "Phase II", l1: "MQM 176K samples", l2: "14 language pairs", l3: "lambda = 0.983 (words)", col: C.orange },
      { x: 620, t: "Phase III", l1: "clean MQM ~25K", l2: "+ synthetic hallucinations", l3: "lambda = 0.055 (score)", col: C.red }
    ];
    for (var i = 0; i < 3; i++) {
      var p = ph[i];
      S("rect", { x: p.x, y: 170, width: 250, height: 130, rx: 8, fill: "none", stroke: p.col, "stroke-width": 2 }, g);
      TX(g, p.x + 16, 196, p.t, { "font-size": 15, fill: p.col, "font-weight": 800 });
      TX(g, p.x + 16, 222, p.l1, { "font-size": 13, fill: C.ink });
      TX(g, p.x + 16, 244, p.l2, { "font-size": 12 });
      TX(g, p.x + 16, 272, p.l3, { "font-size": 12 });
      if (i < 2) arrow(g, p.x + 254, 235, p.x + 286, 235, C.dim);
    }
    S("rect", { x: 40, y: 322, width: 830, height: 50, rx: 6, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 56, 344, "loss per pass:  (1 - lambda) * MSE(score)  +  lambda * weighted severity loss", { "font-size": 14, fill: C.ink });
    TX(g, 56, 364, "Eq. 3 - one knob slides emphasis between the scalar score and the word tags", { "font-size": 12 });
    var n1 = TX(g, 40, 402, "hallucinations: detached sentences, other-detached (LaBSE), oscillatory n-gram loops", { "font-size": 13 });
    chip(g, 40, 430, 880, 44, "NOISY SCORES FIRST, SCARCE SPANS SECOND, CLEAN DATA LAST.", C.orange);
    return {
      update: function (t) {
        n1.setAttribute("opacity", clamp(t * 2 - 1.0, 0, 1));
      }
    };
  });
  step("Predicted spans are charged MQM penalties: minor 1, major 5, critical 10, mapped to a 0-1 score.", "Sections 4.1, 6: Eqs. 5-7.", function (g) {
    head(g, "Spans become an auditable score");
    var toks = [
      { t: "Boris Johnson", c: C.dim }, { t: "ist bei", c: C.red }, { t: "Tory-", c: C.dim },
      { t: "Abgeordneten", c: C.orange }, { t: "völlig in der Gunst", c: C.red }
    ];
    var x = 40;
    for (var i = 0; i < toks.length; i++) {
      var w = toks[i].t.length * 8 + 16;
      S("rect", { x: x, y: 162, width: w, height: 32, rx: 6, fill: "none", stroke: toks[i].c, "stroke-width": 2 }, g);
      TX(g, x + 8, 183, toks[i].t, { "font-size": 13, fill: toks[i].c === C.dim ? C.sub : C.ink });
      x += w + 8;
    }
    TX(g, 176, 216, "CRIT", { "font-size": 11, fill: C.red, "font-weight": 700 });
    TX(g, 320, 216, "MAJ", { "font-size": 11, fill: C.orange, "font-weight": 700 });
    TX(g, 440, 216, "CRIT", { "font-size": 11, fill: C.red, "font-weight": 700 });
    S("rect", { x: 40, y: 236, width: 500, height: 52, rx: 6, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
    TX(g, 56, 258, "e(S) = c_min + 5 c_maj + 10 c_crit = 0 + 5 + 20 = 25", { "font-size": 14, fill: C.ink });
    TX(g, 56, 278, "Eq. 5: penalty arithmetic a human reviewer could redo by hand", { "font-size": 12 });
    S("rect", { x: 40, y: 300, width: 500, height: 52, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 56, 322, "y_mqm = (25 - e(S)) / 25  if e(S) < 25,  else 0", { "font-size": 14, fill: C.ink });
    TX(g, 56, 342, "Eq. 6: here e(S) = 25, so the MQM channel floors at 0.00", { "font-size": 12 });
    var n1 = TX(g, 580, 250, "final fusion (Eq. 7):", { "font-size": 13, fill: C.ink, "font-weight": 700 });
    var n2 = TX(g, 580, 272, "y_sl = w . [mqm, src, ref, src+ref]", { "font-size": 13 });
    var n3 = TX(g, 580, 292, "w = [1/9, 1/3, 1/3, 2/9]", { "font-size": 13 });
    var n4 = TX(g, 580, 322, "the encoder's fullest pass", { "font-size": 12 });
    var n5 = TX(g, 580, 340, "carries the most weight", { "font-size": 12 });
    chip(g, 40, 430, 880, 44, "TWO CRITICAL + ONE MAJOR SPAN FLIP THE MQM CHANNEL TO ZERO.", C.red);
    return {
      update: function (t) {
        n1.setAttribute("opacity", clamp(t * 3 - 0.5, 0, 1));
        n2.setAttribute("opacity", clamp(t * 3 - 0.7, 0, 1));
        n3.setAttribute("opacity", clamp(t * 3 - 0.9, 0, 1));
        n4.setAttribute("opacity", clamp(t * 2 - 1.1, 0, 1));
        n5.setAttribute("opacity", clamp(t * 2 - 1.3, 0, 1));
      }
    };
  });
  step("On WMT22 direct assessment xCOMET-XXL leads segment correlation; reference-free wins hallucination AUROC.", "Sections 6-7: Tables 1 and 6.", function (g) {
    head(g, "State of the art, measured two ways");
    TX(g, 60, 170, "avg segment Pearson rho (Table 1)", { "font-size": 13, fill: C.ink, "font-weight": 700 });
    var rows1 = [
      { l: "Comet-22", v: 0.507, c: C.dim }, { l: "MetricX", v: 0.598, c: C.sub },
      { l: "xCOMET-XL", v: 0.607, c: C.teal }, { l: "xCOMET-XXL", v: 0.609, c: C.teal }
    ];
    for (var i = 0; i < 4; i++) {
      var r = rows1[i], y = 190 + i * 42;
      TX(g, 60, y + 16, r.l, { "font-size": 12 });
      S("rect", { x: 180, y: y, width: r.v * 480, height: 22, fill: "none", stroke: r.c, "stroke-width": 2 }, g);
      TX(g, 188 + r.v * 480, y + 16, r.v.toFixed(3), { "font-size": 12, fill: r.c });
    }
    TX(g, 560, 170, "hallucination AUROC, de-en (Table 6)", { "font-size": 13, fill: C.ink, "font-weight": 700 });
    var rows2 = [
      { l: "CometKiwi-XXL", v: 0.839, c: C.dim }, { l: "xCOMET-XL", v: 0.865, c: C.sub },
      { l: "xCOMET-XXL (src)", v: 0.902, c: C.teal }
    ];
    for (var j = 0; j < 3; j++) {
      var q = rows2[j], y2 = 190 + j * 42;
      TX(g, 560, y2 + 16, q.l, { "font-size": 12 });
      S("rect", { x: 700, y: y2, width: (q.v - 0.7) * 700, height: 22, fill: "none", stroke: q.c, "stroke-width": 2 }, g);
      TX(g, 708 + (q.v - 0.7) * 700, y2 + 16, q.v.toFixed(3), { "font-size": 12, fill: q.c });
    }
    var n1 = TX(g, 60, 380, "AUROC bars start at 0.7 to show differences; rho bars start at 0", { "font-size": 12 });
    var n2 = TX(g, 60, 402, "error-span F1: xCOMET-XXL 0.280 avg vs AutoMQM-GPT4 0.262 (Table 3)", { "font-size": 12 });
    chip(g, 40, 430, 880, 44, "XXL TOPS CORRELATION; THE REFERENCE-FREE MODE WINS HALLUCINATIONS.", C.teal);
    return {
      update: function (t) {
        n1.setAttribute("opacity", clamp(t * 2 - 0.9, 0, 1));
        n2.setAttribute("opacity", clamp(t * 2 - 1.1, 0, 1));
      }
    };
  });
  step("Robustness: detached hallucinations pile at zero and localized critical errors drop the score sharply.", "Section 7: Figures 3-4.", function (g) {
    head(g, "Where it breaks: drift and critical errors");
    TX(g, 60, 170, "score distribution, fully detached (Fig. 4)", { "font-size": 13, fill: C.ink, "font-weight": 700 });
    S("line", { x1: 60, y1: 340, x2: 420, y2: 340, stroke: C.line, "stroke-width": 2 }, g);
    var bars = [
      { x: 70, w: 60, h: 144, c: C.purple }, { x: 140, w: 60, h: 20, c: C.red },
      { x: 210, w: 90, h: 14, c: C.orange }, { x: 310, w: 100, h: 12, c: C.dim }
    ];
    for (var i = 0; i < bars.length; i++) {
      var b = bars[i];
      S("rect", { x: b.x, y: 340 - b.h, width: b.w, height: b.h, fill: "none", stroke: b.c, "stroke-width": 2 }, g);
    }
    TX(g, 66, 358, "0", { "font-size": 11 });
    TX(g, 200, 358, "10", { "font-size": 11 });
    TX(g, 400, 358, "100", { "font-size": 11 });
    var n1 = TX(g, 160, 240, "over 90% of fully detached", { "font-size": 12, fill: C.purple });
    var n2 = TX(g, 160, 258, "hallucinations score below 10", { "font-size": 12, fill: C.purple });
    TX(g, 480, 170, "localized critical errors (Fig. 3)", { "font-size": 13, fill: C.ink, "font-weight": 700 });
    var rows = [
      { l: "Negation", r: "mostly CRIT spans; median score drops ~20 pts" },
      { l: "Swap NUM", r: "mostly CRIT; score drop concentrated positive" },
      { l: "Oscillatory", r: "AUROC 0.922-0.944 for xCOMET-XL variants" }
    ];
    for (var j = 0; j < 3; j++) {
      TX(g, 480, 200 + j * 44, rows[j].l, { "font-size": 13, fill: C.ink, "font-weight": 700 });
      TX(g, 480, 220 + j * 44, rows[j].r, { "font-size": 12 });
    }
    var n3 = TX(g, 480, 350, "rare score increases after perturbation: >90% move < 1 point", { "font-size": 12 });
    chip(g, 40, 430, 880, 44, "THE SCORE SAYS HOW BAD - THE SPANS SAY WHY.", C.orange);
    return {
      update: function (t) {
        n1.setAttribute("opacity", clamp(t * 3 - 0.5, 0, 1));
        n2.setAttribute("opacity", clamp(t * 3 - 0.7, 0, 1));
        n3.setAttribute("opacity", clamp(t * 2 - 1.1, 0, 1));
      }
    };
  });function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "xCOMET: Transparent MT Evaluation through Error Detection", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One XLM-R encoder scores a translation and tags error spans; a curriculum and fusion make it transparent.", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stx);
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

