/* ModernBERT - A Modern Bidirectional Encoder (ACL 2025) - animated explainer.
   Test page: .cache/anim-test-modernbert-acl2025.html
<script src="assets/anim/modernbert-acl2025.js"></script> */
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

  /* ---- Scene 1: the problem ---- */
  step("Encoder-only models missed a decade of efficiency research", "Why the 2018 BERT recipe needed a from-scratch rebuild", function (g) {
    var bL = box(g, 55, 135, 350, 210, "BERT-era encoders\n\n· 512-token context\n· learned position embeddings\n· plain GeLU MLPs\n· padded batches\n· slow dense attention", C.blue, 13);
    var bR = box(g, 555, 135, 350, 210, "Decoders got\n\n· RoPE positions\n· GLU activations\n· Flash Attention\n· sliding windows\n· unpadding", C.teal, 13);
    var ar = arrow(g, 405, 240, 555, 240, C.orange);
    var q1 = TX(g, 480, 228, "?", { "font-size": 22, "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 });
    var h1 = TX(g, 480, 392, "ModernBERT: rebuild the MLM encoder with all five upgrades", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var h2 = TX(g, 480, 424, "2T tokens  ·  149M / 395M params  ·  8192-token context", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return { update: function (e) {
      show(bL, clamp(e / 0.2, 0, 1));
      show(bR, clamp((e - 0.2) / 0.2, 0, 1));
      show(ar, clamp((e - 0.4) / 0.15, 0, 1));
      show(q1, clamp((e - 0.45) / 0.1, 0, 1));
      show(h1, clamp((e - 0.6) / 0.2, 0, 1));
      show(h2, clamp((e - 0.78) / 0.2, 0, 1));
    } };
  });

  /* ---- Scene 2: alternating global / local attention ---- */
  step("Alternating attention: most layers stay local, every third goes global", "128-token sliding windows with RoPE θ = 10,000; full-sequence layers with θ = 160,000", function (g) {
    var toks = [], labels = [], i;
    for (i = 0; i < 8; i++) {
      toks.push(S("rect", { x: 70 + i * 52, y: 140, width: 44, height: 44, rx: 6, fill: "#131a22", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      labels.push(TX(g, 92 + i * 52, 167, "x" + (i + 1), { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
    }
    var win = S("rect", { x: 66, y: 135, width: 104, height: 54, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "5 4", opacity: 0 }, g);
    var bLoc = box(g, 70, 300, 380, 105, "Local layers (2 of 3)\n128-token sliding window\nRoPE θ = 10,000 · Flash Attention 2", C.blue, 13);
    var bGlob = box(g, 510, 300, 380, 105, "Global layer (every 3rd)\nfull sequence, up to 8192 tokens\nRoPE θ = 160,000 · Flash Attention 3", C.teal, 13);
    var fans = [];
    for (i = 0; i < 8; i++) {
      fans.push(S("path", { d: "M700 300 L" + (92 + i * 52) + " 188", stroke: C.teal, "stroke-width": 1, fill: "none", opacity: 0 }, g));
    }
    var note = TX(g, 480, 448, "Local layers carry most of the compute; global layers route information across the sequence", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return { update: function (e) {
      show(toks.concat(labels), clamp(e / 0.12, 0, 1));
      show(win, clamp((e - 0.1) / 0.1, 0, 1));
      var wpos = 66 + clamp((e - 0.15) / 0.35, 0, 1) * 6 * 52;
      win.setAttribute("x", wpos);
      show(bLoc, clamp((e - 0.5) / 0.15, 0, 1));
      show(bGlob, clamp((e - 0.6) / 0.15, 0, 1));
      for (var k = 0; k < 8; k++) {
        show(fans[k], clamp((e - 0.62 - k * 0.03) / 0.08, 0, 1) * 0.7);
      }
      show(note, clamp((e - 0.88) / 0.12, 0, 1));
    } };
  });

  /* ---- Scene 3: unpadding ---- */
  step("Unpadding: strip the pads before the model ever sees them", "Padding removed before token embedding, variable-length Flash Attention over packed sequences", function (g) {
    var pads = [3, 4, 7, 8, 9], reals = [0, 1, 2, 5, 6], rects = [], lab = [], i;
    for (i = 0; i < 10; i++) {
      var isPad = pads.indexOf(i) >= 0;
      rects.push(S("rect", { x: 60 + i * 78, y: 160, width: 70, height: 44, rx: 6, fill: "#131a22", stroke: isPad ? C.dim : C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      lab.push(TX(g, 95 + i * 78, 187, isPad ? "pad" : "tok", { "font-size": 12, fill: isPad ? C.dim : C.sub, "text-anchor": "middle", opacity: 0 }));
    }
    var cap1 = TX(g, 60, 138, "Packed batch (padded view)", { "font-size": 13, fill: C.sub, opacity: 0 });
    var cap2 = TX(g, 60, 268, "Same batch after unpadding - one jagged sequence", { "font-size": 13, fill: C.teal, opacity: 0 });
    var n1 = TX(g, 480, 340, "Zero FLOPs and zero attention on padding: 10–20% faster than other unpadding methods", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var n2 = TX(g, 480, 372, "Greedy document packing keeps over 99% of every training token real content", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return { update: function (e) {
      var all = [];
      for (i = 0; i < 10; i++) all.push(rects[i], lab[i]);
      show(all.concat([cap1]), clamp(e / 0.12, 0, 1));
      var vis = clamp(e / 0.12, 0, 1) * (1 - clamp(e / 0.3, 0, 1));
      for (i = 0; i < pads.length; i++) {
        show([rects[pads[i]], lab[pads[i]]], vis);
      }
      var slide = ease(clamp((e - 0.3) / 0.35, 0, 1));
      for (var k = 0; k < reals.length; k++) {
        var nx = 60 + k * 78;
        var cx = (60 + reals[k] * 78) * (1 - slide) + nx * slide;
        rects[reals[k]].setAttribute("x", cx);
        lab[reals[k]].setAttribute("x", cx + 35);
      }
      show(cap2, clamp((e - 0.4) / 0.1, 0, 1));
      show(n1, clamp((e - 0.6) / 0.2, 0, 1));
      show(n2, clamp((e - 0.78) / 0.2, 0, 1));
    } };
  });

  /* ---- Scene 4: throughput (Table 2) ---- */
  step("Throughput: ModernBERT runs 2.65–3x faster at 8192 tokens", "Table 2 · tokens per second on one RTX 4090 at the 8192-token limit", function (g) {
    var t1 = TX(g, 250, 140, "base size @ 8192 tokens (k tok/s)", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var barsL = [
      bar(g, 110, 400, 70, C.dim, 46.1, 130, 190, "46.1"),
      bar(g, 215, 400, 70, C.dim, 46.8, 130, 190, "46.8"),
      bar(g, 320, 400, 70, C.teal, 123.7, 130, 190, "123.7")
    ];
    var namesL = ["NomicBERT", "GTE-en-MLM", "ModernBERT"], namesLtx = [], i;
    for (i = 0; i < 3; i++) {
      namesLtx.push(TX(g, 145 + i * 105, 424, namesL[i], { "font-size": 11.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
    }
    var t2 = TX(g, 700, 140, "large size @ 8192 (k tok/s)", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var barsR = [
      bar(g, 590, 400, 70, C.dim, 16.5, 50, 190, "16.5"),
      bar(g, 720, 400, 80, C.teal, 46.8, 50, 190, "46.8")
    ];
    var namesRtx = [TX(g, 625, 424, "GTE-large", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }),
                     TX(g, 760, 424, "ModernBERT-large", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle", opacity: 0 })];
    var rule = S("line", { x1: 500, y1: 150, x2: 500, y2: 440, stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
    var foot = TX(g, 480, 468, "Max batch 1604 (vs BERT 1096) · large model: 46,801 vs 16,532 tok/s", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var all = function (b) { return [b.rect, b.val]; };
    return { update: function (e) {
      show([t1, rule, t2].concat(namesLtx).concat(namesRtx), clamp(e / 0.12, 0, 1));
      for (i = 0; i < 3; i++) {
        var el = clamp((e - 0.1 - i * 0.08) / 0.2, 0, 1);
        show(all(barsL[i]), el > 0 ? 1 : 0);
        barsL[i].set(el);
      }
      for (i = 0; i < 2; i++) {
        var er = clamp((e - 0.45 - i * 0.1) / 0.2, 0, 1);
        show(all(barsR[i]), er > 0 ? 1 : 0);
        barsR[i].set(er);
      }
      show(foot, clamp((e - 0.85) / 0.15, 0, 1));
    } };
  });

  /* ---- Scene 5: quality (Table 1) ---- */
  step("Quality: better than every same-size encoder, simultaneously", "Table 1 · base-size encoders (110–149M params), higher is better on all six suites", function (g) {
    var t = TX(g, 480, 138, "Base-size encoders on three of the six Table 1 suites", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var leg1 = S("rect", { x: 320, y: 158, width: 11, height: 11, rx: 2, fill: C.blue, opacity: 0 }, g);
    var leg1t = TX(g, 337, 168, "BERT-base", { "font-size": 12, fill: C.sub, opacity: 0 });
    var leg2 = S("rect", { x: 440, y: 158, width: 11, height: 11, rx: 2, fill: C.teal, opacity: 0 }, g);
    var leg2t = TX(g, 457, 168, "ModernBERT-base", { "font-size": 12, fill: C.sub, opacity: 0 });
    var groups = [
      { gx: 130, name: "GLUE", a: 84.7, b: 88.4, d: "+3.7" },
      { gx: 410, name: "MLDR-ID", a: 32.2, b: 44.0, d: "+11.8" },
      { gx: 690, name: "StackQA", a: 59.5, b: 73.6, d: "+14.1" }
    ];
    var allBars = [], deltas = [], gl = [], i;
    for (i = 0; i < 3; i++) {
      var gr = groups[i];
      allBars.push(bar(g, gr.gx, 420, 52, C.blue, gr.a, 100, 180, gr.a.toFixed(1)));
      allBars.push(bar(g, gr.gx + 62, 420, 52, C.teal, gr.b, 100, 180, gr.b.toFixed(1)));
      deltas.push(TX(g, gr.gx + 88, 420 - (gr.b / 100) * 180 - 26, gr.d, { "font-size": 13, "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      gl.push(TX(g, gr.gx + 57, 446, gr.name, { "font-size": 13, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
    }
    var foot = TX(g, 480, 472, "The large model widens the gap: GLUE 90.4, MLDR-ID 48.6, StackQA 83.9", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return { update: function (e) {
      show([t, leg1, leg1t, leg2, leg2t].concat(gl), clamp(e / 0.12, 0, 1));
      for (i = 0; i < 6; i++) {
        var el = clamp((e - 0.12 - i * 0.07) / 0.18, 0, 1);
        show([allBars[i].rect, allBars[i].val], el > 0 ? 1 : 0);
        allBars[i].set(el);
      }
      for (i = 0; i < 3; i++) show(deltas[i], clamp((e - 0.6 - i * 0.06) / 0.1, 0, 1));
      show(foot, clamp((e - 0.85) / 0.15, 0, 1));
    } };
  });

  /* ---- Scene 6: headline ---- */
  step("Result: a Pareto win on quality, context length, and speed", "ModernBERT-base and -large beat every prior encoder of comparable size on all six suites", function (g) {
    var head = box(g, 180, 125, 600, 62, "The first Pareto improvement for encoders since BERT", C.teal, 17);
    var tiles = [
      { x: 50, l: "GLUE", v: "88.4 / 90.4" },
      { x: 225, l: "BEIR", v: "41.6 / 44.0" },
      { x: 400, l: "StackQA", v: "73.6 / 83.9" },
      { x: 575, l: "context", v: "512 → 8192" },
      { x: 750, l: "long-ctx speed", v: "2.65× / 3×" }
    ];
    var tb = [], i;
    for (i = 0; i < 5; i++) {
      tb.push(box(g, tiles[i].x, 225, 160, 96, tiles[i].l + "\n\n" + tiles[i].v, C.blue, 13));
    }
    var n1 = TX(g, 480, 380, "Better on all six suites — classification, retrieval, long documents, code search — at 8× the context", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var n2 = TX(g, 480, 412, "Trained on 2T tokens of English, code and science · FlexBERT checkpoints released", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var n3 = TX(g, 480, 444, "Tables 1–2 · ACL 2025 · arXiv 2412.13663", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    return { update: function (e) {
      show(head, clamp(e / 0.18, 0, 1));
      for (i = 0; i < 5; i++) show(tb[i], clamp((e - 0.15 - i * 0.07) / 0.12, 0, 1));
      show(n1, clamp((e - 0.55) / 0.15, 0, 1));
      show(n2, clamp((e - 0.7) / 0.15, 0, 1));
      show(n3, clamp((e - 0.85) / 0.15, 0, 1));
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
    TX(svg, 40, 54, "ModernBERT · A Modern Bidirectional Encoder", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Decoder-era efficiency upgrades imported into the BERT recipe, 2T tokens, 8192 context", { "font-size": 17, fill: C.sub });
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