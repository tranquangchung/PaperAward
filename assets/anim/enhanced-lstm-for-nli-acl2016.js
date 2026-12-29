/* ESIM (ACL 2016) — animated explainer.
   <script src="assets/anim/enhanced-lstm-for-nli-acl2016.js"></script> */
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

  /* ---- Scene 1: the NLI task ---- */
  step("NLI: classify the pair — does the hypothesis follow from the premise?",
    "Chen and colleagues, ACL 2016 · Enhanced Sequential Inference Model (ESIM)", function (g) {
    var prem = box(g, 60, 140, 380, 64, "Premise: “A man is reading\na newspaper.”", C.blue, 15);
    var hyp = box(g, 520, 140, 380, 64, "Hypothesis: “A person reads.”", C.teal, 15);
    var mid = box(g, 380, 268, 200, 52, "NLI model ?", C.orange, 16);
    var a1 = arrow(g, 250, 206, 440, 266);
    var a2 = arrow(g, 710, 206, 520, 266);
    var l1 = box(g, 120, 380, 200, 50, "ENTAILMENT", C.teal, 14);
    var l2 = box(g, 380, 380, 200, 50, "CONTRADICTION", C.red, 14);
    var l3 = box(g, 640, 380, 200, 50, "NEUTRAL", C.dim, 14);
    var a3 = arrow(g, 440, 322, 270, 378);
    var a4 = arrow(g, 480, 322, 480, 378);
    var a5 = arrow(g, 520, 322, 690, 378);
    var note = TX(g, 480, 470, "SNLI: 570k pairs · prior best ≈ 86% · this model: 88.0 (88.6 with syntax)", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return { update: function (e) {
      var e1 = ease(e * 2.2); show(prem, e1); show(hyp, e1);
      var e2 = ease(e * 2.2 - 0.55); show(mid, e2); show(a1, e2); show(a2, e2);
      var e3 = ease(e * 2.2 - 1.1); show(l1, e3); show(l2, e3); show(l3, e3); show(a3, e3); show(a4, e3); show(a5, e3); show(note, e3);
    } };
  });

  /* ---- Scene 2: BiLSTM encoding ---- */
  step("Step 1 — BiLSTM encoding: every word vector carries its context",
    "āᵢ = BiLSTM(premise, i) · b̄ⱼ = BiLSTM(hypothesis, j) · 300-D states", function (g) {
    var pw = ["A", "man", "is", "reading", "a", "newspaper."];
    var hw = ["A", "person", "reads."];
    var nodes = [], i, x;
    var note = TX(g, 60, 116, "context = forward + backward pass over the sentence", { "font-size": 14, fill: C.sub, opacity: 0 });
    for (i = 0; i < pw.length; i++) {
      x = 60 + i * 130;
      nodes.push(box(g, x, 140, 110, 42, pw[i], C.blue, 14));
      nodes.push(arrow(g, x + 55, 184, x + 55, 228));
      nodes.push(box(g, x, 230, 110, 42, "ā" + (i + 1), C.teal, 15));
    }
    for (i = 0; i < hw.length; i++) {
      x = 60 + i * 130;
      nodes.push(box(g, x, 330, 110, 42, hw[i], C.blue, 14));
      nodes.push(arrow(g, x + 55, 374, x + 55, 418));
      nodes.push(box(g, x, 420, 110, 42, "b̄" + (i + 1), C.teal, 15));
    }
    return { update: function (e) {
      var k = Math.floor(ease(e) * nodes.length + 0.999);
      show(note, ease(e * 4));
      for (var j = 0; j < nodes.length; j++) show(nodes[j], j < k ? 1 : 0);
    } };
  });

  /* ---- Scene 3: dot-product alignment heatmap ---- */
  step("Step 2 — alignment: one dot product per word pair, no parameters",
    "eᵢⱼ = āᵢᵀ b̄ⱼ — the contexts are already inside the vectors", function (g) {
    var pw = ["A", "man", "is", "reading", "a", "newspaper."];
    var hw = ["A", "person", "reads."];
    var E = [
      [0.06, 0.08, 0.05],
      [0.10, 0.78, 0.22],
      [0.05, 0.10, 0.15],
      [0.04, 0.12, 0.86],
      [0.05, 0.06, 0.05],
      [0.08, 0.15, 0.10]
    ];
    var x0 = 360, y0 = 148, cw = 130, ch = 48;
    var cells = [], i, j, r, c, op, x, y;
    var t1 = TX(g, 60, 120, "premise ↓ / hypothesis →", { "font-size": 14, fill: C.dim, opacity: 0 });
    for (j = 0; j < hw.length; j++) {
      cells.push(TX(g, x0 + j * cw + cw / 2, y0 - 10, hw[j], { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
    }
    for (i = 0; i < pw.length; i++) {
      cells.push(TX(g, x0 - 14, y0 + i * ch + ch / 2 + 5, pw[i], { "font-size": 13.5, fill: C.sub, "text-anchor": "end", opacity: 0 }));
      for (j = 0; j < hw.length; j++) {
        x = x0 + j * cw; y = y0 + i * ch;
        op = 0.06 + E[i][j] * 0.8;
        cells.push(S("rect", { x: x, y: y, width: cw - 6, height: ch - 6, rx: 5, fill: C.teal, opacity: 0 }, g));
        cells[cells.length - 1].setAttribute("data-op", op);
        cells.push(TX(g, x + (cw - 6) / 2, y + ch / 2 + 4, E[i][j].toFixed(2), { "font-size": 12.5, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      }
    }
    var hi = S("rect", { x: x0 + 2 * cw, y: y0 + 3 * ch, width: cw - 6, height: ch - 6, rx: 5, fill: "none", stroke: C.orange, "stroke-width": 2.5, opacity: 0 }, g);
    var note = TX(g, x0 + 3 * cw + 60, y0 + 3 * ch + ch / 2 + 5, "reading ↔ reads", { "font-size": 14, "font-weight": 700, fill: C.orange, opacity: 0 });
    return { update: function (e) {
      var k = Math.floor(ease(e) * cells.length + 0.999);
      for (var n = 0; n < cells.length; n++) {
        if (n < k) {
          var cn = cells[n];
          if (cn.tagName === "rect") cn.setAttribute("opacity", cn.getAttribute("data-op"));
          else show(cn, 1);
        } else show(cells[n], 0);
      }
      var e2 = ease(e * 2 - 1.4); show(hi, e2); show(note, e2); show(t1, e2);
    } };
  });

  /* ---- Scene 4: soft attention retrieves matched content ---- */
  step("Step 3 — soft attention: each word pulls in the matching fragment",
    "ãᵢ = Σⱼ softmax(eᵢ·)ⱼ · b̄ⱼ — mirrored in the other direction for b̃ⱼ", function (g) {
    var word = box(g, 60, 220, 120, 46, "reading", C.blue, 15);
    var lbl = TX(g, 250, 178, "softmax over the e_reading row →", { "font-size": 14, fill: C.sub, opacity: 0 });
    var rows = [["A", 0.04], ["person", 0.10], ["reads.", 0.86]];
    var bars = [], vals = [], baseY = 220, i;
    for (i = 0; i < rows.length; i++) {
      var y = baseY + i * 44;
      bars.push(S("rect", { x: 250, y: y, width: 0, height: 22, rx: 4, fill: i === 2 ? C.teal : C.dim, opacity: 0 }, g));
      bars[bars.length - 1].setAttribute("data-w", rows[i][1] * 400);
      bars.push(TX(g, 250 + rows[i][1] * 400 + 12, y + 16, rows[i][0] + "  " + rows[i][1].toFixed(2), { "font-size": 13.5, fill: C.sub, opacity: 0 }));
    }
    var a1 = arrow(g, 182, 243, 248, 243);
    var got = box(g, 300, 400, 380, 56, "ã_reading = 0.04·b̄₁ + 0.10·b̄₂ + 0.86·b̄₃", C.teal, 14.5);
    var a2 = arrow(g, 490, 350, 490, 398);
    var note = TX(g, 60, 474, "the retrieved vector mostly copies the “reads.” state — soft, not hard, alignment", { "font-size": 13.5, fill: C.dim, opacity: 0 });
    return { update: function (e) {
      show(word, ease(e * 3)); show(a1, ease(e * 3)); show(lbl, ease(e * 3));
      for (var n = 0; n < bars.length; n += 2) {
        var bi = n / 2, e2 = ease(e * 2.4 - bi * 0.25);
        var w = bars[n].getAttribute("data-w") * e2;
        bars[n].setAttribute("width", w);
        bars[n].setAttribute("opacity", e2 > 0 ? 1 : 0);
        bars[n + 1].setAttribute("opacity", e2);
        bars[n + 1].setAttribute("x", 262 + w);
      }
      var e3 = ease(e * 2 - 0.9); show(got, e3); show(a2, e3); show(note, e3);
    } };
  });

  /* ---- Scene 5: enhancement, composition, pooling, classify ---- */
  step("Steps 4–8 — enhance, map, compose, pool, classify",
    "difference sharpens mismatch · product sharpens agreement", function (g) {
    var segs = [
      box(g, 130, 128, 150, 44, "āᵢ", C.blue, 15),
      box(g, 284, 128, 150, 44, "ãᵢ", C.teal, 15),
      box(g, 438, 128, 190, 44, "āᵢ − ãᵢ", C.red, 15),
      box(g, 632, 128, 190, 44, "āᵢ ⊙ ãᵢ", C.orange, 15)
    ];
    var segLbl = TX(g, 476, 106, "enhanced vector mᵢ for “reading”  (m_b mirrored)", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var fB = box(g, 330, 212, 300, 44, "F: one ReLU layer (tames 4× width)", C.sub, 14);
    var aF1 = arrow(g, 480, 176, 480, 210);
    var ca = box(g, 100, 296, 340, 46, "composition BiLSTM — a-side", C.blue, 14);
    var cb = box(g, 520, 296, 340, 46, "composition BiLSTM — b-side", C.blue, 14);
    var aF2 = arrow(g, 430, 256, 270, 294);
    var aF3 = arrow(g, 530, 256, 690, 294);
    var pool = box(g, 280, 380, 400, 44, "pooling: average + max per sentence → v", C.teal, 14);
    var aP1 = arrow(g, 270, 342, 420, 378);
    var aP2 = arrow(g, 690, 342, 540, 378);
    var cls = box(g, 330, 450, 300, 40, "MLP (tanh) → softmax → 3 labels", C.orange, 14);
    var aC = arrow(g, 480, 424, 480, 448);
    var all = [segs, segLbl, fB, aF1, ca, cb, aF2, aF3, pool, aP1, aP2, cls, aC];
    return { update: function (e) {
      var stages = [0.28, 0.42, 0.62, 0.82, 1.0];
      show(segs[0], ease(e * stages[0] * 3.5)); show(segs[1], ease(e * stages[0] * 3.5));
      show(segs[2], ease(e * stages[0] * 3.5)); show(segs[3], ease(e * stages[0] * 3.5)); show(segLbl, ease(e * 2));
      show(fB, ease(e * stages[1] * 2.6)); show(aF1, ease(e * stages[1] * 2.6));
      show(ca, ease(e * stages[2] * 2.6)); show(cb, ease(e * stages[2] * 2.6)); show(aF2, ease(e * stages[2] * 2.6)); show(aF3, ease(e * stages[2] * 2.6));
      show(pool, ease(e * stages[3] * 2.6)); show(aP1, ease(e * stages[3] * 2.6)); show(aP2, ease(e * stages[3] * 2.6));
      show(cls, ease(e * stages[4] * 2.6)); show(aC, ease(e * stages[4] * 2.6));
    } };
  });

  /* ---- Scene 6: SNLI results ---- */
  step("Headline — SNLI test accuracy: a sequential model tops every prior system",
    "Table 1 of the paper · HIM adds a syntactic tree-LSTM branch · ablations all significant at 99%", function (g) {
    var vals = [80.6, 84.2, 86.1, 86.3, 87.6, 88.0, 88.6];
    var names = ["LSTM\nencoders", "intra-\nattention", "mLSTM", "decomp.\nattention", "btree-\nLSTM", "ESIM", "HIM"];
    var cols = [C.dim, C.dim, C.dim, C.dim, C.dim, C.teal, C.orange];
    var baseY = 452, maxV = 95, maxH = 290;
    var bars = [], lbls = [], i;
    var axis = TX(g, 60, 118, "test accuracy (%) — bars start at 0", { "font-size": 14, fill: C.sub, opacity: 0 });
    var line = S("line", { x1: 60, y1: baseY, x2: 880, y2: baseY, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
    for (i = 0; i < vals.length; i++) {
      var x = 70 + i * 116;
      var b = bar(g, x, baseY, 78, cols[i], vals[i], maxV, maxH, vals[i].toFixed(1));
      bars.push(b);
      var nl = names[i].split("\n");
      for (var k = 0; k < nl.length; k++) {
        lbls.push(TX(g, x + 39, baseY + 20 + k * 15, nl[k], { "font-size": 12, fill: i >= 5 ? C.ink : C.sub, "text-anchor": "middle", "font-weight": i >= 5 ? 700 : 400, opacity: 0 }));
      }
    }
    var note = TX(g, 880, 118, "ESIM alone: 88.0  ·  + tree-LSTM (HIM): 88.6", { "font-size": 14.5, "font-weight": 700, fill: C.teal, "text-anchor": "end", opacity: 0 });
    return { update: function (e) {
      show(axis, ease(e * 4)); show(line, ease(e * 4)); show(note, ease(e * 2 - 1.1));
      for (var n = 0; n < bars.length; n++) {
        var e2 = ease(e * 1.9 - n * 0.09);
        show(bars[n].rect, e2 > 0 ? 1 : 0); show(bars[n].val, e2);
        bars[n].set(e2);
      }
      var k2 = Math.floor(ease(e) * lbls.length + 0.999);
      for (var m = 0; m < lbls.length; m++) show(lbls[m], m < k2 ? 1 : 0);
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
    TX(svg, 40, 54, "ESIM · Enhanced LSTM for NLI", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Align, enhance, compose — the sequential model that defined SNLI for years", { "font-size": 17, fill: C.sub });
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