/* DRNN - Document Modeling with a Gated RNN (EMNLP 2015) - animated explainer.
   Test page: .cache/anim-test-drnn-emnlp2015.html
<script src="assets/anim/drnn-emnlp2015.js"></script> */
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

  /* ---- Scene 1: two-level architecture ---- */
  step("Level one and level two: CNN sentences, gated RNN document", "Tang, Qin & Liu, EMNLP 2015 · Figure 1", function (g) {
    var wtok = [], i, wx = [70, 140, 210, 280, 380, 450, 520];
    for (i = 0; i < 7; i++) {
      wtok.push(S("rect", { x: wx[i], y: 130, width: 54, height: 34, rx: 5, fill: "#131a22", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      wtok.push(TX(g, wx[i] + 27, 152, "w" + (i + 1), { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
    }
    var s1 = TX(g, 175, 120, "sentence 1", { "font-size": 11, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var s2 = TX(g, 455, 120, "sentence 2", { "font-size": 11, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var cnn = box(g, 170, 200, 320, 62, "CNN sentence encoder\nfilters of width 1 / 2 / 3", C.blue, 13);
    var a1 = arrow(g, 210, 170, 270, 200, C.blue);
    var a2 = arrow(g, 470, 170, 380, 200, C.blue);
    var sv = [], sx = [140, 260, 380], i2;
    for (i2 = 0; i2 < 3; i2++) {
      sv.push(S("rect", { x: sx[i2], y: 310, width: 80, height: 40, rx: 6, fill: "#131a22", stroke: C.teal, "stroke-width": 1.4, opacity: 0 }, g));
      sv.push(TX(g, sx[i2] + 40, 335, "s" + (i2 + 1), { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
    }
    var d1 = arrow(g, 240, 264, 185, 310, C.teal);
    var d2 = arrow(g, 330, 264, 300, 310, C.teal);
    var d3 = arrow(g, 420, 264, 420, 310, C.teal);
    var rnnL = TX(g, 720, 292, "gated document RNN", { "font-size": 13, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
    var hv = [], hxx = [560, 680, 800], i3;
    for (i3 = 0; i3 < 3; i3++) {
      hv.push(S("rect", { x: hxx[i3], y: 310, width: 70, height: 40, rx: 6, fill: "#131a22", stroke: C.orange, "stroke-width": 1.4, opacity: 0 }, g));
      hv.push(TX(g, hxx[i3] + 35, 335, "h" + (i3 + 1), { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
    }
    var e1 = arrow(g, 460, 330, 560, 330, C.orange);
    var e2 = arrow(g, 630, 330, 680, 330, C.orange);
    var e3 = arrow(g, 750, 330, 800, 330, C.orange);
    var avg = box(g, 620, 400, 110, 36, "average", C.sub, 12);
    var sm = box(g, 770, 400, 130, 36, "softmax", C.sub, 12);
    var f1 = arrow(g, 595, 350, 650, 400, C.sub);
    var f2 = arrow(g, 715, 350, 678, 400, C.sub);
    var f3 = arrow(g, 835, 350, 705, 400, C.sub);
    var f4 = arrow(g, 730, 418, 770, 418, C.sub);
    var cls = TX(g, 835, 462, "P(good) vs P(bad)", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var take = TX(g, 60, 462, "one vector per sentence, then the gated RNN reads the document", { "font-size": 13, fill: C.sub, opacity: 0 });
    return { update: function (e) {
      show(wtok.concat([s1, s2]), clamp(e / 0.14, 0, 1));
      show(cnn, clamp((e - 0.16) / 0.12, 0, 1));
      show([a1, a2], clamp((e - 0.2) / 0.1, 0, 1));
      show([d1, d2, d3], clamp((e - 0.32) / 0.12, 0, 1));
      show(sv, clamp((e - 0.34) / 0.12, 0, 1));
      show(rnnL, clamp((e - 0.5) / 0.1, 0, 1));
      show(hv, clamp((e - 0.52) / 0.12, 0, 1));
      show([e1, e2, e3], clamp((e - 0.56) / 0.12, 0, 1));
      show([avg, sm], clamp((e - 0.7) / 0.12, 0, 1));
      show([f1, f2, f3, f4, cls], clamp((e - 0.74) / 0.12, 0, 1));
      show(take, clamp((e - 0.86) / 0.14, 0, 1));
    } };
  });

  /* ---- Scene 2: the gated unit ---- */
  step("Inside the gated unit: an LSTM with the output gate removed", "Equations 3-6 of the paper", function (g) {
    var intro = TX(g, 70, 138, "The document RNN is an LSTM whose output gate is removed. One update per sentence vector:", { "font-size": 14, fill: C.sub, opacity: 0 });
    var rows = [
      ["input gate", C.teal, "i = σ(W_i·[h(t-1); s(t)] + b_i)", "how much new information enters"],
      ["forget gate", C.blue, "f = σ(W_f·[h(t-1); s(t)] + b_f)", "how much of the old state to keep"],
      ["candidate", C.orange, "g = tanh(W_r·[h(t-1); s(t)] + b_r)", "the new content proposed"],
      ["update", C.red, "h(t) = tanh(i·g + f·h(t-1))", "write it in - no output gate, all of it stays"]
    ];
    var labs = [], eqs = [], descs = [], chips = [], i;
    for (i = 0; i < 4; i++) {
      var y = 190 + i * 62;
      chips.push(S("rect", { x: 70, y: y - 15, width: 8, height: 22, rx: 2, fill: rows[i][1], opacity: 0 }, g));
      labs.push(TX(g, 92, y, rows[i][0], { "font-size": 15, "font-weight": 800, fill: rows[i][1], opacity: 0 }));
      eqs.push(TX(g, 250, y, rows[i][2], { "font-size": 15, fill: C.ink, opacity: 0 }));
      descs.push(TX(g, 560, y, rows[i][3], { "font-size": 12.5, fill: C.sub, opacity: 0 }));
    }
    var note = TX(g, 480, 458, "Drop the output gate and the cell itself must do the remembering - that is the paper.", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    return { update: function (e) {
      show(intro, clamp(e / 0.15, 0, 1));
      for (var k = 0; k < 4; k++) {
        show([chips[k], labs[k], eqs[k], descs[k]], clamp((e - 0.15 - k * 0.14) / 0.12, 0, 1));
      }
      show(note, clamp((e - 0.78) / 0.2, 0, 1));
    } };
  });

  /* ---- Scene 3: ablation bars (Table 3) ---- */
  step("Same sentence vectors, five ways to compose them", "Table 3 ablation · accuracy on Yelp 2013", function (g) {
    var ttl = TX(g, 480, 128, "Ablation on Yelp 2013 accuracy (Table 3)", { "font-size": 16, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var data = [
      ["Average", 0.598, C.blue],
      ["Recurrent", 0.377, C.red],
      ["Rec. Avg", 0.582, C.blue],
      ["GatedNN", 0.636, C.teal],
      ["Bi Gated Avg", 0.637, C.teal]
    ];
    var baseY = 420, maxV = 0.7, maxH = 250, bars = [], labs = [], i;
    for (i = 0; i < 5; i++) {
      var x = 175 + i * 130;
      var b = bar(g, x, baseY, 90, data[i][2], data[i][1], maxV, maxH, data[i][1].toFixed(3));
      bars.push(b);
      labs.push(TX(g, x + 45, 444, data[i][0], { "font-size": 11.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
    }
    var note = TX(g, 480, 474, "Plain recurrence: 0.377. Add averaging: 0.582. Add gating: 0.636+.", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    return { update: function (e) {
      show(ttl, clamp(e / 0.12, 0, 1));
      for (var k = 0; k < 5; k++) {
        var v = clamp((e - 0.12 - k * 0.11) / 0.14, 0, 1);
        show([bars[k].rect, bars[k].val], v);
        bars[k].set(v);
        show(labs[k], v);
      }
      show(note, clamp((e - 0.75) / 0.2, 0, 1));
    } };
  });
  /* ---- Scene 4: comparison table (Table 2) ---- */
  step("The 2015 leaderboard: gated document RNNs top four datasets", "Table 2 main comparison · accuracy", function (g) {
    var ttl = TX(g, 480, 128, "Accuracy on four datasets (Table 2)", { "font-size": 16, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var cols = [400, 530, 660, 800], heads = ["Yelp2013", "Yelp2014", "Yelp2015", "IMDB"], i, c;
    var hdr = TX(g, 100, 172, "model", { "font-size": 13, "font-weight": 700, fill: C.dim, opacity: 0 });
    var hnodes = [hdr];
    for (i = 0; i < 4; i++) {
      hnodes.push(TX(g, cols[i], 172, heads[i], { "font-size": 13, "font-weight": 700, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
    }
    var rows = [
      ["Majority vote", ["0.356", "0.361", "0.369", "0.179"], C.dim, false],
      ["SVM + bigrams", ["0.576", "0.616", "0.624", "0.409"], C.sub, false],
      ["CNN", ["0.597", "0.610", "0.615", "0.376"], C.sub, false],
      ["Conv-GRNN", ["0.637", "0.655", "0.660", "0.425"], C.ink, false],
      ["LSTM-GRNN", ["0.651", "0.671", "0.676", "0.453"], C.teal, true]
    ];
    var hl = S("rect", { x: 85, y: 338, width: 780, height: 28, rx: 5, fill: "#12312a", opacity: 0 }, g);
    var rnodes = [hl];
    for (i = 0; i < 5; i++) {
      var y = 212 + i * 36;
      rnodes.push(TX(g, 100, y, rows[i][0], { "font-size": 13.5, "font-weight": rows[i][3] ? 800 : 400, fill: rows[i][2], opacity: 0 }));
      for (c = 0; c < 4; c++) {
        rnodes.push(TX(g, cols[c], y, rows[i][1][c], { "font-size": 13.5, "font-weight": rows[i][3] ? 800 : 400, fill: rows[i][2], "text-anchor": "middle", opacity: 0 }));
      }
    }
    var note = TX(g, 480, 440, "In 2015 the bar was tuned n-gram SVMs; the gated models clear them on every dataset.", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var note2 = TX(g, 480, 468, "IMDB is hard: 2 classes, 14 sentences per review - best here is still only 0.453.", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return { update: function (e) {
      show(hnodes, clamp(e / 0.15, 0, 1));
      show(rnodes, clamp((e - 0.15) / 0.35, 0, 1));
      show(hl, clamp((e - 0.5) / 0.15, 0, 1) * 0.9);
      show(note, clamp((e - 0.65) / 0.15, 0, 1));
      show(note2, clamp((e - 0.8) / 0.2, 0, 1));
    } };
  });

  /* ---- Scene 5: headline ---- */
  step("Headline: gating, not recurrence, is what makes document modeling work", "Tables 2-3 · LSTM-GRNN accuracy", function (g) {
    var ttl = TX(g, 480, 128, "LSTM-GRNN: best accuracy on all four datasets", { "font-size": 16, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var cards = [
      ["0.676", "Yelp 2015", "1.57M training reviews"],
      ["0.651", "Yelp 2013", "vs 0.576 SVM + bigrams"],
      ["0.453", "IMDB", "vs 0.399 best SVM"]
    ];
    var cns = [], i;
    for (i = 0; i < 3; i++) {
      var x = 90 + i * 280;
      cns.push(S("rect", { x: x, y: 165, width: 220, height: 140, rx: 10, fill: "#131a22", stroke: C.teal, "stroke-width": 1.4, opacity: 0 }, g));
      cns.push(TX(g, x + 110, 235, cards[i][0], { "font-size": 42, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      cns.push(TX(g, x + 110, 265, cards[i][1], { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      cns.push(TX(g, x + 110, 288, cards[i][2], { "font-size": 11.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
    }
    var k1 = TX(g, 480, 385, "Gating, not recurrence, makes document-level composition work.", { "font-size": 19, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var k2 = TX(g, 480, 425, "The same sentence vectors scored 0.377 under a plain RNN and 0.636+ under the gated RNN.", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var k3 = TX(g, 480, 460, "A bridge from word-level deep learning to document-level NLP, three years before BERT-era transfer.", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    return { update: function (e) {
      show(ttl, clamp(e / 0.12, 0, 1));
      for (var k = 0; k < 3; k++) show(cns.slice(k * 4, k * 4 + 4), clamp((e - 0.12 - k * 0.12) / 0.14, 0, 1));
      show(k1, clamp((e - 0.55) / 0.15, 0, 1));
      show(k2, clamp((e - 0.7) / 0.15, 0, 1));
      show(k3, clamp((e - 0.85) / 0.15, 0, 1));
    } };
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
    TX(svg, 40, 54, "Document Modeling with a Gated RNN", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Sentence vectors composed by a gated RNN · EMNLP 2015 · Tang, Qin, Liu", { "font-size": 17, fill: C.sub });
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