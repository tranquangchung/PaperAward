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
  step("With context the model prefers 'Three'; without it, the stale prior prefers 'Two'.", "Figure 1: An illustration of context-aware decoding.", function (g) {
    head(g, "The failure: the prior outvotes the evidence");
    S("rect", { x: 40, y: 160, width: 420, height: 120, rx: 8, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 56, 190, "Context c: Argentina won World Cups in", { fill: C.ink });
    TX(g, 56, 212, "1978, 1986 and 2022.", { fill: C.ink });
    TX(g, 56, 244, "Query x: How many World Cups has", {});
    TX(g, 56, 266, "Argentina won?", {});
    arrow(g, 470, 220, 520, 220, C.dim);
    TX(g, 560, 176, "WITH CONTEXT", { "font-size": 14, fill: C.teal, "font-weight": 700 });
    TX(g, 760, 176, "PRIOR (NO CONTEXT)", { "font-size": 14, fill: C.red, "font-weight": 700 });
    var base = 340;
    function bar(x, h, col) {
      var r = S("rect", { x: x, y: base, width: 30, height: 0, rx: 3, fill: col }, g);
      return { r: r, h: h };
    }
    var ctxBars = [bar(560, 45, C.dim), bar(600, 150, C.teal), bar(640, 16, C.dim)];
    var frBars = [bar(760, 140, C.red), bar(800, 38, C.dim), bar(840, 20, C.dim)];
    var toks = [["Two", 560], ["Three", 600], ["One", 640], ["Two", 760], ["Three", 800], ["One", 840]];
    for (var i = 0; i < toks.length; i++) TX(g, toks[i][1] + 15, 360, toks[i][0], { "font-size": 13, "text-anchor": "middle" });
    var ans = TX(g, 560, 396, "regular decoding samples the prior -> 'Two'", { "font-size": 15, fill: C.red, "font-weight": 700 });
    chip(g, 40, 430, 880, 44, "THE MEMORIZED PRIOR OUT-VOTES THE EVIDENCE.", C.red);
    var all = ctxBars.concat(frBars);
    return {
      update: function (t) {
        var e = ease(clamp(t * 1.4, 0, 1));
        for (var j = 0; j < all.length; j++) {
          all[j].r.setAttribute("height", all[j].h * e);
          all[j].r.setAttribute("y", base - all[j].h * e);
        }
        ans.setAttribute("opacity", clamp(t * 2 - 1, 0, 1));
      }
    };
  });
  step("CAD multiplies with-context logits by (1+a) and subtracts a times the context-free logits.", "Section 2.2: the PMI factorization and its softmax form.", function (g) {
    head(g, "CAD: subtract the prior, keep the evidence");
    TX(g, 40, 168, "(1+a) * logit(y_t | c, x, y<t)   -   a * logit(y_t | x, y<t)", { "font-size": 18, fill: C.ink, "font-weight": 700 });
    var base = 350;
    TX(g, 60, 202, "WITH CONTEXT", { "font-size": 14, fill: C.teal, "font-weight": 700 });
    TX(g, 380, 202, "PRIOR", { "font-size": 14, fill: C.red, "font-weight": 700 });
    TX(g, 700, 202, "ADJUSTED", { "font-size": 14, fill: C.orange, "font-weight": 700 });
    TX(g, 348, 300, "-", { "font-size": 26, fill: C.sub, "font-weight": 700 });
    TX(g, 668, 300, "=", { "font-size": 26, fill: C.sub, "font-weight": 700 });
    function bar(x, h, col) {
      return { r: S("rect", { x: x, y: base - h, width: 30, height: h, rx: 3, fill: col }, g), h: h };
    }
    var ctxH = [40, 120, 13], frH = [112, 30, 16], adjH = [4, 132, 2];
    var xs = [60, 100, 140, 380, 420, 460, 700, 740, 780];
    var bars = [];
    for (var i = 0; i < 9; i++) bars.push(bar(xs[i], ctxH[i % 3], i < 3 ? C.dim : (i < 6 ? C.dim : C.dim)));
    bars[1].r.setAttribute("fill", C.teal); bars[3].r.setAttribute("fill", C.red); bars[7].r.setAttribute("fill", C.orange);
    bars[7].r.setAttribute("height", ctxH[1]); bars[7].r.setAttribute("y", base - ctxH[1]);
    var toks = ["Two", "Three", "One"];
    for (var k = 0; k < 3; k++) {
      TX(g, xs[k] + 15, 370, toks[k], { "font-size": 13, "text-anchor": "middle" });
      TX(g, xs[k + 3] + 15, 370, toks[k], { "font-size": 13, "text-anchor": "middle" });
      TX(g, xs[k + 6] + 15, 370, toks[k], { "font-size": 13, "text-anchor": "middle" });
    }
    var note = TX(g, 40, 402, "with a=1 the 'Two' mass the prior liked cancels; only the context's gain on 'Three' survives", { "font-size": 14 });
    chip(g, 40, 430, 880, 44, "WHAT SURVIVES IS WHAT THE CONTEXT ADDED.", C.teal);
    return {
      update: function (t) {
        var e = ease(t);
        var adj = [bars[6], bars[7], bars[8]];
        var hs = [ctxH, adjH];
        for (var j = 0; j < 3; j++) {
          var h = lerp(hs[0][j], hs[1][j], e);
          adj[j].r.setAttribute("height", Math.max(h, 2));
          adj[j].r.setAttribute("y", base - Math.max(h, 2));
        }
        note.setAttribute("opacity", clamp(t * 2 - 1, 0, 1));
      }
    };
  });
  step("Each token needs both passes: one with the context, one without.", "Section 3.2: decoding strategies on the adjusted distribution.", function (g) {
    head(g, "Cost: two forward passes per token");
    function box(x, y, w, h, label, col) {
      S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "none", stroke: col || C.line, "stroke-width": 2 }, g);
      TX(g, x + w / 2, y + h / 2 + 5, label, { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    }
    box(50, 230, 150, 60, "token step t");
    box(320, 150, 220, 64, "LM  with context", C.teal);
    box(320, 310, 220, 64, "LM  no context", C.red);
    box(630, 225, 150, 70, "(1+a) contrast", C.orange);
    box(830, 230, 90, 60, "sample");
    arrow(g, 200, 250, 320, 182, C.dim);
    arrow(g, 200, 270, 320, 342, C.dim);
    arrow(g, 540, 182, 630, 250, C.dim);
    arrow(g, 540, 342, 630, 270, C.dim);
    arrow(g, 780, 260, 830, 260, C.dim);
    TX(g, 332, 168, "forward pass 1", { "font-size": 12, fill: C.teal });
    TX(g, 332, 328, "forward pass 2", { "font-size": 12, fill: C.red });
    var p1 = S("circle", { cx: 200, cy: 250, r: 6, fill: C.teal }, g);
    var p2 = S("circle", { cx: 200, cy: 270, r: 6, fill: C.red }, g);
    chip(g, 40, 430, 880, 44, "NO WEIGHTS TOUCHED: FAITHFULNESS COSTS 2x FORWARD PASSES.", C.orange);
    function leg(a, b, c, d, t) { return t < 0.5 ? [lerp(a[0], b[0], t * 2), lerp(a[1], b[1], t * 2)] : [lerp(c[0], d[0], (t - 0.5) * 2), lerp(c[1], d[1], (t - 0.5) * 2)]; }
    return {
      update: function (t) {
        var q1 = leg([200, 250], [320, 182], [540, 182], [618, 252], t);
        var q2 = leg([200, 270], [320, 342], [540, 342], [618, 268], t);
        p1.setAttribute("cx", q1[0]); p1.setAttribute("cy", q1[1]);
        p2.setAttribute("cx", q2[0]); p2.setAttribute("cy", q2[1]);
      }
    };
  });  step("Faithfulness rises on summarization and explodes where context contradicts the prior.", "Tables 2-3: summarization and knowledge-conflict results.", function (g) {
    head(g, "What it buys: faithfulness and conflict");
    var base = 360;
    S("line", { x1: 60, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 2 }, g);
    S("rect", { x: 700, y: 148, width: 14, height: 14, rx: 3, fill: C.dim }, g);
    TX(g, 720, 160, "regular", { "font-size": 13 });
    S("rect", { x: 800, y: 148, width: 14, height: 14, rx: 3, fill: C.teal }, g);
    TX(g, 820, 160, "CAD", { "font-size": 13 });
    var groups = [
      { x: 110, model: "LLaMA-30B", metric: "ROUGE-L, CNN-DM", v: [25.8, 31.8] },
      { x: 370, model: "LLaMA-30B", metric: "FactKB, CNN-DM", v: [76.8, 87.8] },
      { x: 630, model: "GPT-Neo-20B", metric: "EM, NQ-Swap", v: [16.1, 36.8] }
    ];
    var bars = [];
    for (var i = 0; i < groups.length; i++) {
      var gr = groups[i];
      TX(g, gr.x, 176, gr.model, { "font-size": 14, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      TX(g, gr.x, 196, gr.metric, { "font-size": 13, "text-anchor": "middle" });
      var gmax = Math.max(gr.v[0], gr.v[1]);
      for (var j = 0; j < 2; j++) {
        var x = gr.x - 40 + j * 44;
        var h = 132 * gr.v[j] / gmax;
        var r = S("rect", { x: x, y: base, width: 34, height: 0, rx: 3, fill: j ? C.teal : C.dim }, g);
        var lab = TX(g, x + 17, base - h - 8, String(gr.v[j]), { "font-size": 13, "text-anchor": "middle", fill: j ? C.teal : C.sub });
        bars.push({ r: r, lab: lab, h: h, gi: i });
      }
      TX(g, gr.x - 23, 380, "reg.", { "font-size": 12, "text-anchor": "middle" });
      TX(g, gr.x + 21, 380, "CAD", { "font-size": 12, "text-anchor": "middle", fill: C.teal });
    }
    chip(g, 40, 430, 880, 44, "NQ-SWAP EM 16.1 -> 36.8: THE ANSWER FINALLY FOLLOWS THE DOCUMENT.", C.teal);
    return {
      update: function (t) {
        for (var j = 0; j < bars.length; j++) {
          var b = bars[j];
          var e = ease(clamp(t * 2 - b.gi * 0.35, 0, 1));
          b.r.setAttribute("height", b.h * e);
          b.r.setAttribute("y", base - b.h * e);
          b.lab.setAttribute("y", base - b.h * e - 8);
          b.lab.setAttribute("opacity", e);
        }
      }
    };
  });
  step("a=0.5 is robust for summarization; conflict tasks prefer a stronger a.", "Figure 3: Effect of the adjustment level alpha.", function (g) {
    head(g, "Tuning alpha");
    var x0 = 100, x1 = 900, base = 360, top = 170;
    function px(a) { return x0 + (a + 0.5) / 9.5 * (x1 - x0); }
    function py(p) { return base - (base - top) * p; }
    S("line", { x1: x0, y1: base, x2: x1, y2: base, stroke: C.line, "stroke-width": 2 }, g);
    S("line", { x1: x0, y1: top, x2: x0, y2: base, stroke: C.line, "stroke-width": 2 }, g);
    var ticks = [-0.5, 0, 1, 2, 4, 9];
    for (var i = 0; i < ticks.length; i++) TX(g, px(ticks[i]), 380, String(ticks[i]), { "font-size": 12, "text-anchor": "middle" });
    TX(g, 918, 402, "alpha", { "font-size": 13, "text-anchor": "end" });
    var pts = [[-0.5, 0.06], [0, 0.42], [0.5, 0.95], [1, 1.0], [2, 0.96], [4, 0.78], [9, 0.34]];
    var d = "";
    for (var k = 0; k < pts.length; k++) d += (k ? " L " : "M ") + px(pts[k][0]).toFixed(1) + " " + py(pts[k][1]).toFixed(1);
    var path = S("path", { d: d, fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
    var L = path.getTotalLength();
    path.setAttribute("stroke-dasharray", L);
    var marks = [
      { a: 0, p: 0.42, col: C.red },
      { a: 0.5, p: 0.95, col: C.orange },
      { a: 1, p: 1.0, col: C.blue }
    ];
    var dots = [];
    for (var m = 0; m < marks.length; m++) dots.push(S("circle", { cx: px(marks[m].a), cy: py(marks[m].p), r: 6, fill: marks[m].col, opacity: 0 }, g));
    var leg = [];
    leg.push(S("circle", { cx: 440, cy: 402, r: 5, fill: C.red }, g));
    leg.push(TX(g, 452, 406, "regular (a=0)", { "font-size": 13 }));
    leg.push(S("circle", { cx: 580, cy: 402, r: 5, fill: C.orange }, g));
    leg.push(TX(g, 592, 406, "a=0.5 summarization", { "font-size": 13 }));
    leg.push(S("circle", { cx: 760, cy: 402, r: 5, fill: C.blue }, g));
    leg.push(TX(g, 772, 406, "a=1 conflict", { "font-size": 13 }));
    chip(g, 40, 430, 880, 44, "ALPHA=0 IS REGULAR DECODING; TOO MUCH ALPHA DROWNS THE CONTEXT.", C.orange);
    return {
      update: function (t) {
        var e = ease(t);
        path.setAttribute("stroke-dashoffset", L * (1 - e));
        var o = clamp(t * 2 - 1, 0, 1);
        for (var j = 0; j < dots.length; j++) dots[j].setAttribute("opacity", o);
        for (var q = 0; q < leg.length; q++) leg[q].setAttribute("opacity", o);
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
    TX(svg, 40, 54, "Trusting Your Evidence: Hallucinate Less with Context-aware Decoding", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Subtract the context-free logits and the model reads the evidence, not its memory.", { "font-size": 16, fill: C.sub });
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

