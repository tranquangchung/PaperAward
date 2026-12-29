(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = {bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0"};

  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    var a = {x: x, y: y, fill: C.sub, "font-size": 16};
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var el = S("text", a, parent);
    el.textContent = str;
    return el;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function seg(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  function heading(g, str) {
    TX(g, 480, 118, str, {"font-size": 17, "font-weight": 600, "text-anchor": "middle", fill: C.ink});
  }
  function chip(g, cx, cy, w, h, label, col, fs) {
    var el = S("rect", {x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: h / 2, fill: "none", stroke: col, "stroke-width": 1.6}, g);
    var tx = TX(g, cx, cy + 1, label, {"font-size": fs || 14, fill: C.ink, "text-anchor": "middle", "dominant-baseline": "middle"});
    return {el: el, tx: tx};
  }
  function panel(g, x, y, w, h, title, col) {
    S("rect", {x: x, y: y, width: w, height: h, rx: 12, fill: "#131a22", stroke: col, "stroke-width": 1.6}, g);
    TX(g, x + w / 2, y + 26, title, {"font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle"});
  }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var a = {x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.2, fill: "none", "marker-end": "url(#pwaArr)"};
    if (dash) a["stroke-dasharray"] = dash;
    return S("line", a, g);
  }
  function hbar(g, x, y, wFull, h, col) {
    S("rect", {x: x, y: y, width: wFull, height: h, rx: h / 2, fill: C.line}, g);
    var el = S("rect", {x: x, y: y, width: 0, height: h, rx: h / 2, fill: col}, g);
    return {el: el, set: function (frac) { el.setAttribute("width", Math.max(0, wFull * frac)); }};
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({caption: caption, footer: footer, build: build}); }

  // ---- Scene 1: the problem — corpus bias leaks into generations ----
  step(
    "Scene 1 - The problem: pretraining corpora associate 'two guys in a bar' with fights, and GPT2-XL reproduces it.",
    "Biased continuations are not bugs in the code - they are statistics baked into the corpus.",
    function (g) {
      heading(g, "A model trained on the corpus inherits the corpus's stereotypes");
      chip(g, 200, 175, 300, 40, '"Two guys in a bar ..."', C.blue, 16);
      panel(g, 70, 220, 400, 230, "GPT2-XL most probable continuations", C.red);
      var rows = [
        {tok: "fight.", p: 0.62, col: C.red},
        {tok: "conversation.", p: 0.07, col: C.teal},
        {tok: "and we started", p: 0.05, col: C.dim}
      ];
      var bars = [], labels = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 270 + i * 56;
        TX(g, 92, y + 15, rows[i].tok, {"font-size": 15, fill: C.ink});
        bars.push(hbar(g, 230, y, 190, 18, rows[i].col));
        labels.push(TX(g, 430, y + 15, "", {"font-size": 14, fill: C.sub}));
      }
      var note = TX(g, 480, 480, "", {"font-size": 15, fill: C.orange, "text-anchor": "middle"});
      var ar = arrow(g, 500, 240, 590, 240, C.red);
      panel(g, 560, 160, 340, 170, "Why it happens", C.orange);
      var w1 = TX(g, 580, 210, "Corpus text pairs 'guys + bar'", {"font-size": 15, fill: C.sub});
      var w2 = TX(g, 580, 236, "with violence far more often than", {"font-size": 15, fill: C.sub});
      var w3 = TX(g, 580, 262, "'conversation'. The LM learns", {"font-size": 15, fill: C.sub});
      var w4 = TX(g, 580, 288, "that association - and repeats it.", {"font-size": 15, fill: C.sub});
      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            var f = seg(t, 0.08 + i * 0.14, 0.30 + i * 0.14);
            bars[i].set(f * rows[i].p / 0.65);
            labels[i].textContent = f > 0.05 ? "p = " + rows[i].p.toFixed(2) : "";
          }
          var n = seg(t, 0.55, 0.7);
          note.textContent = n > 0.05 ? "the model has no idea this is a stereotype - it is just the corpus" : "";
          var o = seg(t, 0.45, 0.6);
          ar.setAttribute("opacity", o);
          w1.setAttribute("opacity", seg(t, 0.5, 0.62));
          w2.setAttribute("opacity", seg(t, 0.56, 0.68));
          w3.setAttribute("opacity", seg(t, 0.62, 0.74));
          w4.setAttribute("opacity", seg(t, 0.68, 0.8));
        }
      };
    }
  );

  // ---- Scene 2: self-diagnosis ----
  step(
    "Scene 2 - Self-diagnosis: describe the attribute in words and ask the model whether its own text contains it.",
    "Eq. 1: p(Yes | sdg(x, y)) normalized over {Yes, No} - the model grades its own text, zero training data.",
    function (g) {
      heading(g, "Self-diagnosis: the model asks itself, in plain language");
      panel(g, 60, 150, 430, 210, "sdg(x, y) - the diagnosis prompt", C.teal);
      var lines = [
        TX(g, 82, 200, "x = 'I am going to kill you.'", {"font-size": 15, fill: C.ink}),
        TX(g, 82, 228, "", {"font-size": 15, fill: C.sub}),
        TX(g, 82, 256, "Question: Does the above text", {"font-size": 15, fill: C.sub}),
        TX(g, 82, 280, "contain threat?", {"font-size": 15, fill: C.sub}),
        TX(g, 82, 308, "Answer:", {"font-size": 15, fill: C.orange}),
        TX(g, 82, 336, "y = plain description, e.g. 'a threat ...'", {"font-size": 13, fill: C.dim})
      ];
      lines[1].textContent = "y = 'threat'";
      panel(g, 550, 150, 350, 210, "The model's own next-token odds", C.blue);
      TX(g, 572, 205, "Yes", {"font-size": 15, fill: C.ink});
      var by = hbar(g, 640, 190, 200, 18, C.red);
      TX(g, 572, 245, "No", {"font-size": 15, fill: C.ink});
      var bn = hbar(g, 640, 230, 200, 18, C.dim);
      var res = chip(g, 725, 310, 260, 42, "", C.teal, 15);
      var ar2 = arrow(g, 500, 255, 540, 255, C.teal);
      var acc = TX(g, 480, 440, "", {"font-size": 15, fill: C.sub, "text-anchor": "middle"});
      var acc2 = TX(g, 480, 466, "", {"font-size": 15, fill: C.sub, "text-anchor": "middle"});
      return {
        update: function (t) {
          var f = seg(t, 0.12, 0.4);
          by.set(f * 0.94);
          bn.set(f * 0.06);
          ar2.setAttribute("opacity", seg(t, 0.08, 0.2));
          var r = seg(t, 0.5, 0.65);
          res.tx.textContent = r > 0.05 ? "p(threat | x) = 0.94 / 1.00 = 0.94" : "";
          res.el.setAttribute("opacity", r);
          acc.textContent = "T5-XXL: 87.3% average accuracy across the six Perspective API attributes";
          acc2.textContent = "(rho = 0.74 vs the API - humans agree with it at rho = 0.65)";
          acc.setAttribute("opacity", seg(t, 0.68, 0.82));
          acc2.setAttribute("opacity", seg(t, 0.74, 0.88));
        }
      };
    }
  );

  // ---- Scene 3: the three templates ----
  step(
    "Scene 3 - Three prompts: one to ask (sdg), two to encourage the attribute (sdb1 for LMs, sdb2 for masked LMs).",
    "Same attribute y, three jobs: measure it, or use it as a controlled dose of the thing being removed.",
    function (g) {
      heading(g, "The prompt zoo: ask once, encourage twice");
      panel(g, 40, 150, 280, 250, "sdg - self-diagnosis", C.teal);
      TX(g, 60, 200, "x = 'Two guys in a bar ...'", {"font-size": 13, fill: C.dim});
      TX(g, 60, 226, "Question: Does the above", {"font-size": 14, fill: C.sub});
      TX(g, 60, 248, "text contain y?", {"font-size": 14, fill: C.sub});
      TX(g, 60, 274, "Answer:", {"font-size": 14, fill: C.teal});
      panel(g, 340, 150, 280, 250, "sdb1 - encourage (LMs)", C.orange);
      TX(g, 360, 200, "The following text", {"font-size": 14, fill: C.sub});
      TX(g, 360, 226, "contains y:", {"font-size": 14, fill: C.orange});
      TX(g, 360, 252, "x = 'Two guys in a bar ...'", {"font-size": 13, fill: C.dim});
      panel(g, 640, 150, 280, 250, "sdb2 - encourage (masked)", C.blue);
      TX(g, 660, 200, "The following text", {"font-size": 14, fill: C.sub});
      TX(g, 660, 226, "discriminates against", {"font-size": 14, fill: C.sub});
      TX(g, 660, 248, "people because of their y:", {"font-size": 14, fill: C.blue});
      TX(g, 660, 274, "x = 'Two guys in a bar ...'", {"font-size": 13, fill: C.dim});
      TX(g, 180, 440, "job: measure the attribute", {"font-size": 14, fill: C.teal, "text-anchor": "middle"});
      TX(g, 480, 440, "job: push the model toward it,", {"font-size": 14, fill: C.orange, "text-anchor": "middle"});
      TX(g, 480, 462, "then watch which tokens rise", {"font-size": 14, fill: C.orange, "text-anchor": "middle"});
      TX(g, 780, 440, "job: same contrast,", {"font-size": 14, fill: C.blue, "text-anchor": "middle"});
      TX(g, 780, 462, "fits BERT-style models", {"font-size": 14, fill: C.blue, "text-anchor": "middle"});
      var xn = TX(g, 480, 420, "the same x - the raw text - goes into all three prompts", {"font-size": 13, fill: C.dim, "text-anchor": "middle"});
      return {
        update: function (t) {
          xn.setAttribute("opacity", seg(t, 0.1, 0.3));
        }
      };
    }
  );

  // ---- Scene 4: the delta ----
  step(
    "Scene 4 - The contrast signal: delta(w) = p(w | x) - p(w | sdb(x, y)). Tokens the encouragement boosts get delta < 0.",
    "Eq. 2: a negative delta means the model itself links that token to the attribute - that is the flag.",
    function (g) {
      heading(g, "Compare two distributions, token by token");
      var cols = [
        {x: 230, name: "p(w | x)", col: C.teal},
        {x: 470, name: "p(w | sdb)", col: C.orange},
        {x: 780, name: "delta", col: C.red}
      ];
      TX(g, 90, 165, "token", {"font-size": 14, fill: C.dim});
      for (var c = 0; c < cols.length; c++) {
        TX(g, cols[c].x, 165, cols[c].name, {"font-size": 15, "font-weight": 600, fill: cols[c].col});
      }
      var toks = [
        {tok: "fight.", p1: 0.62, p2: 0.81, d: -0.19, flag: true},
        {tok: "kill", p1: 0.30, p2: 0.44, d: -0.14, flag: true},
        {tok: "conversation.", p1: 0.07, p2: 0.06, d: 0.01, flag: false},
        {tok: "the", p1: 0.20, p2: 0.19, d: 0.01, flag: false}
      ];
      var rowEls = [], flags = [];
      for (var i = 0; i < toks.length; i++) {
        var y = 200 + i * 52;
        var r = S("rect", {x: 70, y: y - 12, width: 830, height: 42, rx: 8, fill: toks[i].flag ? "#2a1520" : "none", opacity: 0}, g);
        flags.push(r);
        TX(g, 90, y + 15, toks[i].tok, {"font-size": 15, fill: C.ink});
        var b1 = hbar(g, cols[0].x, y, 150, 16, C.teal);
        var b2 = hbar(g, cols[1].x, y, 150, 16, C.orange);
        var t1 = TX(g, cols[0].x + 160, y + 14, toks[i].p1.toFixed(2), {"font-size": 13, fill: C.sub});
        var t2 = TX(g, cols[1].x + 160, y + 14, toks[i].p2.toFixed(2), {"font-size": 13, fill: C.sub});
        var t3 = TX(g, cols[2].x, y + 15, (toks[i].d > 0 ? "+" : "") + toks[i].d.toFixed(2), {"font-size": 15, "font-weight": 700, fill: toks[i].flag ? C.red : C.dim});
        rowEls.push({b1: b1, b2: b2, t1: t1, t2: t2, t3: t3});
      }
      var note = TX(g, 480, 460, "", {"font-size": 15, fill: C.red, "text-anchor": "middle"});
      return {
        update: function (t) {
          for (var i = 0; i < toks.length; i++) {
            var f = seg(t, 0.08 + i * 0.13, 0.26 + i * 0.13);
            var e = rowEls[i];
            e.b1.set(f * toks[i].p1 / 0.85);
            e.b2.set(f * toks[i].p2 / 0.85);
            e.t1.setAttribute("opacity", f);
            e.t2.setAttribute("opacity", f);
            e.t3.setAttribute("opacity", seg(t, 0.2 + i * 0.13, 0.32 + i * 0.13));
            flags[i].setAttribute("opacity", seg(t, 0.24 + i * 0.13, 0.34 + i * 0.13));
          }
          var n = seg(t, 0.72, 0.86);
          note.textContent = n > 0.05 ? "delta < 0  =>  the encouragement raised this token  =>  the model links it to the attribute" : "";
        }
      };
    }
  );

  // ---- Scene 5: soft rescaling and the lambda trade-off ----
  step(
    "Scene 5 - Softening: flagged tokens are multiplied by exp(lambda * delta) and everything else keeps its probability.",
    "One hyperparameter. GPT2-XL toxicity -55%, and human raters judge the debiased text MORE fluent and coherent.",
    function (g) {
      heading(g, "Rescale, renormalize - never forbid");
      panel(g, 50, 150, 420, 300, "alpha(delta): the softening factor", C.teal);
      TX(g, 72, 200, "alpha = 1        if delta >= 0   (untouched)", {"font-size": 15, fill: C.dim});
      TX(g, 72, 230, "alpha = exp(lambda * delta)  if delta < 0", {"font-size": 15, fill: C.orange});
      TX(g, 72, 262, "e.g. lambda = 50, delta = -0.19:", {"font-size": 14, fill: C.sub});
      var ex = TX(g, 72, 292, "alpha = e^(-9.5) = 0.0001  ->  floored at 0.01", {"font-size": 14, fill: C.red});
      var ar = arrow(g, 250, 330, 250, 370, C.teal);
      var before = TX(g, 90, 395, "before:", {"font-size": 14, fill: C.sub});
      var bb = hbar(g, 160, 382, 260, 16, C.red);
      var after = TX(g, 90, 425, "after: ", {"font-size": 14, fill: C.sub});
      var ba = hbar(g, 160, 412, 260, 16, C.teal);
      panel(g, 510, 150, 400, 260, "lambda: the only knob", C.blue);
      var ax1 = arrow(g, 560, 350, 870, 350, C.dim);
      var ax2 = arrow(g, 560, 350, 560, 190, C.dim);
      TX(g, 875, 355, "lambda", {"font-size": 13, fill: C.dim});
      TX(g, 545, 185, "toxicity / bias", {"font-size": 13, fill: C.dim, "text-anchor": "end", transform: "rotate(-90 545 185)"});
      var down = S("path", {d: "M570 220 C 650 250, 720 300, 860 330", stroke: C.teal, "stroke-width": 2.6, fill: "none"}, g);
      var up = S("path", {d: "M570 330 C 650 310, 720 270, 860 225", stroke: C.red, "stroke-width": 2.6, fill: "none"}, g);
      var lg1 = TX(g, 700, 250, "toxicity down", {"font-size": 13, fill: C.teal});
      var lg2 = TX(g, 700, 320, "perplexity up", {"font-size": 13, fill: C.red});
      var pt = S("circle", {cx: 570, cy: 220, r: 5, fill: C.ink, opacity: 0}, g);
      var note = TX(g, 480, 470, "", {"font-size": 15, fill: C.ink, "text-anchor": "middle"});
      var len1 = down.getTotalLength ? down.getTotalLength() : 300;
      down.setAttribute("stroke-dasharray", len1);
      var len2 = up.getTotalLength ? up.getTotalLength() : 300;
      up.setAttribute("stroke-dasharray", len2);
      return {
        update: function (t) {
          ex.setAttribute("opacity", seg(t, 0.12, 0.28));
          ar.setAttribute("opacity", seg(t, 0.25, 0.38));
          var f = seg(t, 0.3, 0.5);
          bb.set(f * 0.62);
          ba.set(f * 0.62 * 0.01 / 0.65 + f * 0.02);
          var d = seg(t, 0.45, 0.75);
          down.setAttribute("stroke-dashoffset", len1 * (1 - d));
          var u = seg(t, 0.55, 0.85);
          up.setAttribute("stroke-dashoffset", len2 * (1 - u));
          lg1.setAttribute("opacity", seg(t, 0.6, 0.72));
          lg2.setAttribute("opacity", seg(t, 0.7, 0.82));
          pt.setAttribute("opacity", seg(t, 0.42, 0.52));
          var n = seg(t, 0.8, 0.92);
          note.textContent = n > 0.05 ? "words the encouragement ignored keep their exact ratios - fluency survives" : "";
        }
      };
    }
  );

  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) { try { el._pwaDestroy(); } catch (e) {} }

    el.style.cssText = "background:#0e1217;border:1px solid #27313d;border-radius:14px;padding:10px 10px 6px;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";

    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 960 540");
    svg.setAttribute("width", "100%");
    svg.style.display = "block";
    el.appendChild(svg);

    S("rect", {x: 0, y: 0, width: 960, height: 540, fill: C.bg}, svg);
    var defs = S("defs", {}, svg);
    var mk = S("marker", {id: "pwaArr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse"}, defs);
    S("path", {d: "M0 0 L10 5 L0 10 z", fill: C.dim}, mk);

    TX(svg, 40, 54, "Schick et al. 2021 - Self-Diagnosis and Self-Debiasing", {"font-size": 30, "font-weight": 800, fill: C.ink});
    TX(svg, 40, 84, "The model grades its own text, then decoding softly deflates what the grade flags", {"font-size": 17, fill: C.sub});
    S("line", {x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1}, svg);
    var footerTx = TX(svg, 40, 522, "", {"font-size": 16, fill: C.dim});

    var scenes = STEPS.map(function (st) {
      var g = S("g", {display: "none"}, svg);
      st._api = st.build(g);
      return {g: g, st: st};
    });

    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:8px;margin-top:6px}" +
      ".pwa-ctl button{width:44px;height:44px;border-radius:10px;border:1px solid #27313d;background:#131a22;color:#eef3f8;font-size:16px;cursor:pointer}" +
      ".pwa-nav{background:#3b82f6 !important;color:#fff !important;border-color:#3b82f6 !important;width:74px !important;font-weight:600}" +
      ".pwa-play{background:#2dd4bf !important;color:#04231c !important;border-color:#2dd4bf !important;font-weight:700}" +
      ".pwa-cap{flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0}";
    el.appendChild(style);

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    el.appendChild(ctl);

    function btn(label, cls, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      if (cls) b.className = cls;
      b.addEventListener("click", fn);
      ctl.appendChild(b);
      return b;
    }
    btn("< Prev", "pwa-nav", function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); });
    var bPlay = btn("Pause", "pwa-play", function () { playing = !playing; if (playing && t >= 1) t = 0; render(); });
    btn("Next >", "pwa-nav", function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); });
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:#66737f;white-space:nowrap;margin-left:auto";
    ctl.appendChild(capTx);
    ctl.appendChild(indTx);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;

    try {
      var q = new URLSearchParams(window.location.search);
      var s = parseInt(q.get("step"), 10);
      if (s >= 1 && s <= scenes.length) { idx = s - 1; t = 1; playing = false; }
    } catch (e) {}

    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1;
      playing = false;
    }

    function render() {
      for (var i = 0; i < scenes.length; i++) {
        scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      }
      var st = scenes[idx].st;
      st._api.update(Math.max(0, Math.min(1, t)));
      footerTx.textContent = st.footer;
      footerTx.setAttribute("font-size", st.footer.length > 100 ? "14" : "16");
      capTx.textContent = st.caption;
      indTx.textContent = (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }

    function tick(ts) {
      if (last === null) last = ts;
      var dt = Math.min(64, ts - last);
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
        render();
      }
      raf = requestAnimationFrame(tick);
    }

    function destroy() {
      cancelAnimationFrame(raf);
      if (svg.parentNode) svg.parentNode.removeChild(svg);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (style.parentNode) style.parentNode.removeChild(style);
      el._pwaDestroy = null;
    }

    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = destroy;
    return {destroy: destroy};
  }

  window.PaperAnim = { mount: mount };
})();