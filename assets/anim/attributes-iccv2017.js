(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0" };
  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", { x: x, y: y }, parent);
    t.textContent = str;
    var a = { fill: C.sub, "font-size": 16 };
    for (var k in (attrs || {})) a[k] = attrs[k];
    for (var k2 in a) t.setAttribute(k2, a[k2]);
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function box(g, x, y, w, h, label, col, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
    var lines = String(label).split("\n");
    var lh = (fs || 12.5) + 4;
    var y0 = y + h / 2 + 5 - (lines.length - 1) * lh / 2;
    var ts = [];
    for (var i = 0; i < lines.length; i++) {
      ts.push(TX(g, x + w / 2, y0 + i * lh, lines[i], { "font-size": fs || 12.5, "font-weight": 700, fill: col === C.dim ? C.sub : col, "text-anchor": "middle", opacity: 0 }));
    }
    return [r, ts];
  }
  function arrow(g, x1, y1, x2, y2, col) {
    var c = col || C.dim;
    var p = S("path", { d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    var q = S("path", { d: "M" + (x2 - 8 * Math.cos(a - 0.45)) + " " + (y2 - 8 * Math.sin(a - 0.45)) + " L" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a + 0.45)) + " " + (y2 - 8 * Math.sin(a + 0.45)), stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    return [p, q];
  }
  function show(nodes, v) {
    if (!Array.isArray(nodes)) nodes = [nodes];
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (Array.isArray(n)) show(n, v); else n.setAttribute("opacity", v);
    }
  }
  /* one bar in a bar chart; grows from baseline */
  function bar(g, x, baseY, w, col, val, maxV, maxH, txt) {
    var r = S("rect", { x: x, y: baseY, width: w, height: 0, fill: col, rx: 2, opacity: 0 }, g);
    var vt = TX(g, x + w / 2, baseY - 6, txt != null ? txt : String(val), { "font-size": 12, "font-weight": 700, fill: col, "text-anchor": "middle", opacity: 0 });
    var h = val / maxV * maxH;
    function set(e) {
      var hh = h * ease(e);
      r.setAttribute("height", hh);
      r.setAttribute("y", baseY - hh);
      vt.setAttribute("y", baseY - hh - 6);
    }
    return { rect: r, val: vt, set: set };
  }
function ph(e, a, b) { return clamp((e - a) / (b - a), 0, 1); }

// ---------- Scene 1: the problem ----------
step("Prior CNN+RNN captioners translate image features straight into language.", "Section 1", function (g) {
  var img = box(g, 60, 180, 150, 64, "Image I\nGoogleNet pool5", C.blue, 13);
  var cnn = box(g, 280, 180, 170, 64, "CNN features\n1,024-dim vector", C.teal, 13);
  var lstm = box(g, 520, 180, 150, 64, "LSTM decoder", C.teal, 13);
  var cap = box(g, 740, 180, 160, 64, "Caption, one\nword per step", C.orange, 13);
  var a1 = arrow(g, 214, 212, 276, 212, C.sub);
  var a2 = arrow(g, 454, 212, 516, 212, C.sub);
  var a3 = arrow(g, 674, 212, 736, 212, C.sub);
  var miss = box(g, 280, 320, 400, 70, "Missing: explicit semantics\nwhat words would a human name here?", C.red, 13.5);
  var words = TX(g, 280, 425, "dog · boat · red · walking · herd", { "opacity": 0, "font-size": 15, fill: C.dim });
  var fix = TX(g, 280, 455, "The fix: detect the words, then feed them to the LSTM", { "opacity": 0, "font-size": 15, fill: C.teal });
  return {
    update: function (e) {
      show([img, cnn, lstm, cap], ph(e, 0.0, 0.2));
      show([a1, a2, a3], ph(e, 0.14, 0.3));
      show(miss, ph(e, 0.38, 0.56));
      show(words, ph(e, 0.54, 0.7));
      show(fix, ph(e, 0.72, 0.9));
    }
  };
});

// ---------- Scene 2: attribute detection ----------
step("1,000 common COCO words are detected with weakly supervised MIL.", "Section 3.1", function (g) {
  var img = box(g, 60, 170, 140, 60, "Image", C.blue, 13);
  var mil = box(g, 270, 150, 230, 100, "MIL detectors\n1,000 most common COCO words\nno attribute annotations", C.orange, 12.5);
  var ar1 = arrow(g, 204, 200, 266, 200, C.sub);
  var av = box(g, 580, 150, 300, 100, "A: 1,000-way probabilities\nman 0.669 · herd 0.583\ndog 0.555 · boat 0.87", C.teal, 13);
  var ar2 = arrow(g, 504, 200, 576, 200, C.sub);
  var n1 = TX(g, 270, 290, "Trained purely on COCO captions (Fang et al., 2015)", { "opacity": 0, "font-size": 14, fill: C.sub });
  var n2 = TX(g, 270, 318, "Same A vector is shared by all five LSTM-A variants", { "opacity": 0, "font-size": 14, fill: C.sub });
  var ex = TX(g, 60, 400, "Example: sheep image → man 0.669, herd 0.583 · boat image → dog 0.555", { "opacity": 0, "font-size": 14.5, fill: C.ink });
  var ex2 = TX(g, 60, 428, "Detected words become quotable vocabulary for the decoder", { "opacity": 0, "font-size": 14.5, fill: C.teal });
  return {
    update: function (e) {
      show(img, ph(e, 0.0, 0.14));
      show(ar1, ph(e, 0.1, 0.22));
      show(mil, ph(e, 0.18, 0.36));
      show(ar2, ph(e, 0.34, 0.46));
      show(av, ph(e, 0.42, 0.6));
      show([n1, n2], ph(e, 0.6, 0.76));
      show([ex, ex2], ph(e, 0.78, 0.95));
    }
  };
});

// ---------- Scene 3: LSTM-A1 attributes only ----------
step("Attributes alone already beat the image-only LSTM on COCO.", "Table 1", function (g) {
  var av = box(g, 60, 150, 200, 64, "A: attribute vector", C.teal, 13);
  var ta = box(g, 330, 150, 160, 64, "Ta · A\nproject to 1,024", C.teal, 13);
  var lstm = box(g, 560, 150, 150, 64, "LSTM-A1\ndecode words", C.blue, 13);
  var a1 = arrow(g, 264, 182, 326, 182, C.sub);
  var a2 = arrow(g, 494, 182, 556, 182, C.sub);
  var n1 = TX(g, 60, 250, "Image features never enter: the decoder runs on word embeddings alone", { "opacity": 0, "font-size": 14, fill: C.sub });
  var tt = TX(g, 330, 310, "LSTM-A1 vs plain LSTM, relative gains", { "opacity": 0, "font-size": 15, fill: C.ink });
  var b1 = bar(g, 340, 440, 90, C.dim, 11.6, 14, 110, "");
  var b2 = bar(g, 520, 440, 90, C.teal, 13.9, 14, 110, "");
  var v1 = TX(g, 352, 428, "+11.6%", { "opacity": 0, "font-size": 15, fill: C.ink });
  var v2 = TX(g, 622, 350, "+13.9%", { "opacity": 0, "font-size": 15, fill: C.teal });
  var l1 = TX(g, 330, 458, "BLEU@4", { "opacity": 0, "font-size": 13.5, fill: C.sub });
  var l2 = TX(g, 508, 458, "CIDEr-D", { "opacity": 0, "font-size": 13.5, fill: C.sub });
  var n3 = TX(g, 60, 330, "Also: METEOR +7.8%, ROUGE-L +5.1%", { "opacity": 0, "font-size": 14, fill: C.sub });
  return {
    update: function (e) {
      show([av, ta, lstm], ph(e, 0.0, 0.2));
      show([a1, a2], ph(e, 0.14, 0.28));
      show(n1, ph(e, 0.24, 0.38));
      show(tt, ph(e, 0.34, 0.46));
      show([l1, l2], ph(e, 0.4, 0.52));
      b1.set(ph(e, 0.42, 0.62));
      b2.set(ph(e, 0.5, 0.72));
      show([b1.rect, b1.val], ph(e, 0.42, 0.52));
      show([b2.rect, b2.val], ph(e, 0.5, 0.6));
      show(v1, ph(e, 0.6, 0.72));
      show(v2, ph(e, 0.68, 0.8));
      show([n3], ph(e, 0.76, 0.9));
    }
  };
});

// ---------- Scene 4: five variants ----------
step("Where and when attributes enter the LSTM defines the five variants.", "Figure 1", function (g) {
  function seq(y, lab, items) {
    var lb = box(g, 60, y, 150, 44, lab, C.dim, 12.5);
    var nodes = [lb], x = 230;
    for (var i = 0; i < items.length; i++) {
      var w = items[i][1];
      nodes.push(box(g, x, y, w, 44, items[i][0], items[i][2], 11.5));
      x += w + 12;
    }
    return nodes;
  }
  var TA = ["Ta·A", 64, C.teal], TV = ["Tv·I", 64, C.blue], WO = ["w1…wN", 74, C.dim], WI = ["wi + Tv·I", 92, C.blue], WA = ["wi + Ta·A", 92, C.teal];
  var r1 = seq(120, "A1  attrs only", [TA, WO]);
  var r2 = seq(190, "A2  img → attr", [TV, TA, WO]);
  var r3 = seq(260, "A3  attr → img", [TA, TV, WO]);
  var r4 = seq(330, "A4  img each step", [TA, WI, WI, WO]);
  var r5 = seq(400, "A5  attr each step", [TV, WA, WA, WO]);
  var n1 = TX(g, 60, 468, "Teal = attributes · blue = image features · A3 wins BLEU/METEOR · A5 best on 5 of 7 metrics", { "opacity": 0, "font-size": 14, fill: C.sub });
  var all = r1.concat(r2, r3, r4, r5);
  return {
    update: function (e) {
      show(all.slice(0, 2), ph(e, 0.0, 0.12));
      show(all.slice(2, 4), ph(e, 0.1, 0.22));
      show(all.slice(4, 6), ph(e, 0.2, 0.32));
      show(all.slice(6, 8), ph(e, 0.3, 0.42));
      show(all.slice(8, 10), ph(e, 0.4, 0.52));
      show(all.slice(10), ph(e, 0.5, 0.62));
      show(n1, ph(e, 0.66, 0.85));
    }
  };
});

// ---------- Scene 5: CIDEr-D comparison ----------
step("Combining image and attributes lifts CIDEr-D from 84.3 to 98.6.", "Table 1 · COCO test", function (g) {
  var tt = TX(g, 60, 130, "CIDEr-D on the Karpathy test split (%)", { "opacity": 0, "font-size": 16, fill: C.ink });
  var defs = [
    ["LSTM", 84.3, C.dim], ["A4", 90.6, C.red], ["A1", 96.0, C.blue],
    ["A2", 97.5, C.blue], ["A3", 98.4, C.teal], ["A5", 98.6, C.teal]
  ];
  var bs = [], labs = [];
  for (var i = 0; i < defs.length; i++) {
    var x = 110 + i * 135;
    var b = bar(g, x, 420, 84, defs[i][2], defs[i][1], 100, 250, defs[i][1].toFixed(1));
    bs.push(b);
    labs.push(TX(g, x + 42, 446, defs[i][0], { "opacity": 0, "font-size": 13.5, fill: C.sub, "text-anchor": "middle" }));
  }
  var n1 = TX(g, 60, 482, "A4 (image at every step) is weakest · A3 attributes-first and A5 attributes-every-step top the table", { "opacity": 0, "font-size": 14, fill: C.sub });
  return {
    update: function (e) {
      show(tt, ph(e, 0.0, 0.12));
      show(labs, ph(e, 0.08, 0.2));
      for (var i = 0; i < bs.length; i++) {
        bs[i].set(ph(e, 0.14 + i * 0.08, 0.32 + i * 0.08));
        show([bs[i].rect, bs[i].val], ph(e, 0.14 + i * 0.08, 0.2 + i * 0.08));
      }
      show(n1, ph(e, 0.7, 0.9));
    }
  };
});

// ---------- Scene 6: leaderboard headline ----------
step("LSTM-A3 ranked first on the 2017 COCO test-server leaderboard.", "Table 2 · Section 4.4", function (g) {
  var tt = TX(g, 60, 130, "CIDEr-D, online test server, c5 (%)", { "opacity": 0, "font-size": 16, fill: C.ink });
  var defs = [
    ["MSM@MSRA", 98.4, C.teal], ["ATT", 94.3, C.dim], ["Google", 94.3, C.dim], ["MSR Captivator", 93.1, C.dim]
  ];
  var bars = [], vals = [], labs = [];
  for (var i = 0; i < defs.length; i++) {
    var y = 170 + i * 62;
    var w = (defs[i][1] - 88) * 6.2;
    var r = S("rect", { x: 260, y: y, width: 0, height: 36, rx: 5, fill: defs[i][2], opacity: 0 }, g);
    r._w = w;
    bars.push(r);
    vals.push(TX(g, 270 + w, y + 24, String(defs[i][1]), { "opacity": 0, "font-size": 15, fill: defs[i][2] === C.teal ? C.teal : C.ink }));
    labs.push(TX(g, 60, y + 24, defs[i][0], { "opacity": 0, "font-size": 13.5, fill: C.sub }));
  }
  var big = TX(g, 60, 440, "c5 / c40:  98.4 / 100.3   ·   with ResNet-152 attributes:  104.9 / 105.3", { "opacity": 0, "font-size": 16, fill: C.teal });
  var n2 = TX(g, 60, 472, "Final submission: LSTM-A3 with ResNet-152 2,048-way image features", { "opacity": 0, "font-size": 14, fill: C.sub });
  return {
    update: function (e) {
      show(tt, ph(e, 0.0, 0.12));
      show(labs, ph(e, 0.08, 0.2));
      for (var i = 0; i < bars.length; i++) {
        var p = ph(e, 0.14 + i * 0.1, 0.34 + i * 0.1);
        bars[i].setAttribute("width", (bars[i]._w * p).toFixed(1));
      }
      show(bars, ph(e, 0.14, 0.3));
      show(vals, ph(e, 0.5, 0.66));
      show(big, ph(e, 0.62, 0.8));
      show(n2, ph(e, 0.76, 0.92));
    }
  };
});
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Boosting Image Captioning with Attributes", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Detected words join CNN features in the LSTM decoder · ICCV 2017 · Yao et al. (MSRA)", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { def: st, grp: grp, api: st.build(grp) };
    });

    var ctl = document.createElement("style");
    ctl.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 4px;font:14px/1.4 system-ui,sans-serif;color:#9aa8b6;}" +
      ".pwa-ctl button{background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font:inherit;}" +
      ".pwa-ctl button:hover{border-color:#2dd4a7;}" +
      ".pwa-ctl .pwa-cap{flex:1;text-align:center;color:#eef3f8;}" +
      ".pwa-ctl .pwa-ind{font-variant-numeric:tabular-nums;color:#66737f;}";
    document.head.appendChild(ctl);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    var bPrev = document.createElement("button"); bPrev.textContent = "\u25c0 Prev";
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.textContent = "Next \u25b6";
    var capTx = document.createElement("span"); capTx.className = "pwa-cap";
    var indTx = document.createElement("span"); indTx.className = "pwa-ind";
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = new URLSearchParams(window.location.search).get("step");
      if (q) { idx = clamp(parseInt(q, 10) - 1 || 0, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { playing = false; t = 1; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].grp.setAttribute("display", i === idx ? "inline" : "none");
      footerTx.textContent = scenes[idx].def.footer;
      capTx.textContent = scenes[idx].def.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      scenes[idx].api.update(t);
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = Math.min(ts - last, 100); last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
        scenes[idx].api.update(clamp(t, 0, 1));
      }
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx + scenes.length - 1) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
    render();
    raf = requestAnimationFrame(tick);
  }

    window.PaperAnim = { mount: mount };
})();
