/* A Diversity-Promoting Objective Function for Neural Conversation Models (NAACL 2015) — animated explainer.
   Derived from the mean-teacher engine; test with:
   <script src="assets/anim/li-diversity-naacl2015.js"></script> */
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
/* Scenes: Li et al. 2015 — MMI diversity for neural dialogue (NAACL 2015) */

/* ---- Scene 1: generic collapse ---- */
step(
  "Train on maximum likelihood and the safest replies win — four canned lines take 32% of all output.",
  "Li et al., NAACL 2015 — a diversity-promoting objective for neural conversation",
  function (g) {
    TX(g, 60, 122, "A likelihood-trained chatbot collapses onto:", { "font-size": 15, fill: C.sub });
    var labels = [
      "\"I don't know.\"",
      "\"I don't know what you are talking about.\"",
      "\"I don't think that is a good idea.\"",
      "\"Oh my god.\""
    ];
    var boxes = [];
    for (var i = 0; i < labels.length; i++) {
      boxes.push(box(g, 60, 138 + i * 68, 430, 54, labels[i], C.red, 15));
    }
    var big = TX(g, 700, 250, "32%", { "font-size": 60, "font-weight": 800, fill: C.red, opacity: 0 });
    var l1 = TX(g, 700, 292, "of ALL generated responses were", { "font-size": 15, fill: C.sub, opacity: 0 });
    var l2 = TX(g, 700, 314, "just these four canned replies", { "font-size": 15, fill: C.sub, opacity: 0 });
    var note = TX(g, 60, 440, "Every reply is trained toward one reference, so safe and generic wins.", { "font-size": 15, fill: C.orange, "font-weight": 700, opacity: 0 });
    return {
      update: function (e) {
        for (var i = 0; i < boxes.length; i++) show(boxes[i], e > 0.08 + i * 0.14 ? 1 : 0);
        show([big, l1, l2], e > 0.62 ? 1 : 0);
        show(note, e > 0.82 ? 1 : 0);
      }
    };
  }
);

/* ---- Scene 2: MLE picks generic ---- */
step(
  "MLE decoding just picks the most probable reply, and generic replies are the most probable.",
  "Li et al., NAACL 2015 — a diversity-promoting objective for neural conversation",
  function (g) {
    var ctx = box(g, 330, 116, 300, 46, "Context:  \"how's it going?\"", C.blue, 14);
    var eq = TX(g, 480, 208, "MLE decoding:   T*  =  argmax over T  of  log p(T | S)", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var left = box(g, 90, 250, 340, 70, "\"I don't know.\"\nhigh p(T | S)", C.red, 14);
    var right = box(g, 530, 242, 340, 86, "\"Pretty great — just got back\nfrom hiking with friends.\"\nlower p(T | S)", C.blue, 13);
    var a1 = arrow(g, 390, 162, 262, 248, C.dim);
    var a2 = arrow(g, 570, 162, 698, 240, C.dim);
    var pick = TX(g, 260, 352, "picked by argmax", { "font-size": 14, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
    var skip = TX(g, 700, 352, "never chosen", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var note = TX(g, 480, 430, "Short, safe replies carry the most probability mass — so they keep winning.", { "font-size": 14.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (e) {
        show(ctx, e > 0 ? 1 : 0);
        show(eq, e > 0.15 ? 1 : 0);
        show(a1, e > 0.3 ? 1 : 0);
        show(left, e > 0.35 ? 1 : 0);
        show(a2, e > 0.55 ? 1 : 0);
        show(right, e > 0.6 ? 1 : 0);
        show([pick, skip], e > 0.78 ? 1 : 0);
        show(note, e > 0.88 ? 1 : 0);
      }
    };
  }
);

/* ---- Scene 3: the MMI objective ---- */
step(
  "The fix: score replies by mutual information — relevance to the context minus a penalty for genericness.",
  "Li et al., NAACL 2015 — a diversity-promoting objective for neural conversation",
  function (g) {
    var eq = TX(g, 480, 142, "argmax over T  [  log p(T | S)  −  λ · log p(T)  ]", { "font-size": 22, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var sub = TX(g, 480, 168, "Mutual-information objective (Eq. 9)", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var rel = box(g, 80, 210, 360, 100, "Relevance term\nlog p(T | S)\n\"fits the context\"", C.teal, 13.5);
    var pen = box(g, 520, 210, 360, 100, "Anti-LM penalty\n−λ · log p(T)\n\"generic replies pay for it\"", C.red, 13.5);
    var a1 = arrow(g, 260, 312, 420, 368, C.dim);
    var a2 = arrow(g, 700, 312, 540, 368, C.dim);
    var net = box(g, 300, 370, 360, 60, "Net MMI score decides\nthe winning reply", C.orange, 14);
    var note = TX(g, 480, 462, "λ trades off \"fits the context\" against \"not generic\"", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (e) {
        show(eq, e > 0 ? 1 : 0);
        show(sub, e > 0.1 ? 1 : 0);
        show(rel, e > 0.25 ? 1 : 0);
        show(pen, e > 0.4 ? 1 : 0);
        show([a1, a2], e > 0.6 ? 1 : 0);
        show(net, e > 0.7 ? 1 : 0);
        show(note, e > 0.85 ? 1 : 0);
      }
    };
  }
);

/* ---- Scene 4: anti-LM penalty, gamma cutoff ---- */
step(
  "The anti-LM penalty only charges for the first gamma words; later words are pinned by context, not habit.",
  "Li et al., NAACL 2015 — a diversity-promoting objective for neural conversation",
  function (g) {
    var head = TX(g, 60, 124, "Anti-LM: only the first γ words pay the penalty", { "font-size": 16, "font-weight": 700, fill: C.ink, opacity: 0 });
    var words = ["We", "just", "got", "back", "from", "hiking."];
    var toks = [];
    for (var i = 0; i < words.length; i++) {
      toks.push(box(g, 70 + i * 124, 170, 110, 44, words[i], i < 3 ? C.red : C.dim, 15));
    }
    var b1 = S("path", { d: "M70 226 v8 h358 v-8", stroke: C.red, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    var b2 = S("path", { d: "M456 226 v8 h338 v-8", stroke: C.dim, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    var t1 = TX(g, 249, 256, "penalized by the language model", { "font-size": 13, fill: C.red, "text-anchor": "middle", opacity: 0 });
    var t2 = TX(g, 625, 256, "free — ignored", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var eq = TX(g, 60, 310, "U(T)  =  Σ  log p(tᵢ | earlier words, S)   —   summed over the first γ words only", { "font-size": 15.5, fill: C.ink, opacity: 0 });
    /* step plot g(k) */
    var ax1 = S("line", { x1: 100, y1: 460, x2: 500, y2: 460, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
    var ax2 = S("line", { x1: 100, y1: 350, x2: 100, y2: 460, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
    var gp = S("path", { d: "M100 360 L260 360 L260 460 L500 460", stroke: C.red, "stroke-width": 2, fill: "none", opacity: 0 }, g);
    var gt = S("line", { x1: 260, y1: 356, x2: 260, y2: 464, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "4 3", opacity: 0 }, g);
    var gl = TX(g, 260, 478, "γ", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var gl2 = TX(g, 78, 366, "g(k)", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var gl3 = TX(g, 460, 448, "word index k", { "font-size": 12, fill: C.dim, opacity: 0 }, g);
    var note = TX(g, 700, 400, "Words past the first few are", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var note2 = TX(g, 700, 420, "pinned by context, not by habit —", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var note3 = TX(g, 700, 440, "penalizing them would hurt fluency.", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (e) {
        show(head, e > 0 ? 1 : 0);
        for (var i = 0; i < toks.length; i++) show(toks[i], e > 0.08 + i * 0.07 ? 1 : 0);
        show([b1, t1], e > 0.55 ? 1 : 0);
        show([b2, t2], e > 0.62 ? 1 : 0);
        show(eq, e > 0.68 ? 1 : 0);
        show([ax1, ax2, gp, gt, gl, gl2, gl3], e > 0.75 ? 1 : 0);
        show([note, note2, note3], e > 0.86 ? 1 : 0);
      }
    };
  }
);

/* ---- Scene 5: MMI-bidi reranking ---- */
step(
  "MMI-bidi: generate an N-best list with the forward model, then rerank it with a backward model that checks how well the reply explains the context.",
  "Li et al., NAACL 2015 — a diversity-promoting objective for neural conversation",
  function (g) {
    var A = box(g, 70, 128, 200, 62, "Forward model\np(T | S)", C.blue, 13.5);
    var a1 = arrow(g, 272, 159, 376, 159, C.dim);
    var B = box(g, 380, 128, 200, 62, "N-best list\nbeam 200 → ~173", C.orange, 13.5);
    var a2 = arrow(g, 582, 159, 686, 159, C.dim);
    var Cm = box(g, 690, 128, 200, 62, "Backward model\np(S | T)", C.blue, 13.5);
    var rr = box(g, 280, 246, 400, 78, "Rerank every candidate\n(1−λ) log p(T|S) + λ log p(S|T) + γNₜ", C.teal, 14);
    var a3 = arrow(g, 480, 192, 480, 244, C.dim);
    var a4 = arrow(g, 760, 192, 660, 246, C.dim);
    var a5 = arrow(g, 480, 326, 480, 350, C.dim);
    var c1 = box(g, 140, 352, 620, 38, "\"I'm good — just got back from hiking!\"", C.teal, 13.5);
    var c2 = box(g, 140, 398, 620, 38, "\"I don't know.\"", C.dim, 13.5);
    var c3 = box(g, 140, 444, 620, 38, "\"The weather is nice.\"", C.dim, 13.5);
    var tag = TX(g, 775, 376, "← reranked #1", { "font-size": 13.5, "font-weight": 700, fill: C.teal, opacity: 0 });
    return {
      update: function (e) {
        show(A, e > 0 ? 1 : 0);
        show(a1, e > 0.12 ? 1 : 0);
        show(B, e > 0.2 ? 1 : 0);
        show(a2, e > 0.32 ? 1 : 0);
        show(Cm, e > 0.4 ? 1 : 0);
        show([a3, a4], e > 0.52 ? 1 : 0);
        show(rr, e > 0.58 ? 1 : 0);
        show(a5, e > 0.68 ? 1 : 0);
        show(c1, e > 0.72 ? 1 : 0);
        show(c2, e > 0.8 ? 1 : 0);
        show(c3, e > 0.86 ? 1 : 0);
        show(tag, e > 0.92 ? 1 : 0);
      }
    };
  }
);

/* ---- Scene 6: headline results (Table 2, Twitter) ---- */
step(
  "On Twitter, MMI-bidi lifts BLEU from 4.31 to 5.22 and distinct-2 from 0.107 to 0.270 — better and more diverse at once.",
  "Li et al., NAACL 2015 — a diversity-promoting objective for neural conversation",
  function (g) {
    var ttl = TX(g, 480, 132, "Twitter dataset (Table 2): quality and diversity rise together", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var head = TX(g, 480, 196, "BLEU 4.31 → 5.22  (+21%)     ·     distinct-2  0.107 → 0.270  (2.5×)", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var b1 = bar(g, 195, 420, 70, C.red, 4.31, 6, 200, "4.31");
    var b2 = bar(g, 285, 420, 70, C.teal, 5.22, 6, 200, "5.22");
    var b3 = bar(g, 555, 420, 70, C.red, 0.107, 0.3, 200, "0.107");
    var b4 = bar(g, 645, 420, 70, C.teal, 0.27, 0.3, 200, "0.270");
    var lb1 = TX(g, 230, 442, "seq2seq", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var lb2 = TX(g, 320, 442, "MMI-bidi", { "font-size": 12.5, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var lb3 = TX(g, 590, 442, "seq2seq", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var lb4 = TX(g, 680, 442, "MMI-bidi", { "font-size": 12.5, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var gn1 = TX(g, 275, 466, "BLEU", { "font-size": 14, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var gn2 = TX(g, 635, 466, "distinct-2", { "font-size": 14, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var base = S("line", { x1: 150, y1: 420, x2: 810, y2: 420, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
    var note = TX(g, 480, 486, "MMI-bidi reranking vs plain seq2seq MLE decoding — same model, different objective", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (e) {
        show(ttl, e > 0 ? 1 : 0);
        show(base, e > 0.05 ? 1 : 0);
        show([b1.rect, b1.val, lb1], e > 0.1 ? 1 : 0);
        b1.set(e);
        show([b2.rect, b2.val, lb2], e > 0.25 ? 1 : 0);
        b2.set(e);
        show([b3.rect, b3.val, lb3], e > 0.4 ? 1 : 0);
        b3.set(e);
        show([b4.rect, b4.val, lb4], e > 0.55 ? 1 : 0);
        b4.set(e);
        show([gn1, gn2], e > 0.65 ? 1 : 0);
        show(head, e > 0.78 ? 1 : 0);
        show(note, e > 0.9 ? 1 : 0);
      }
    };
  }
);
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Diversity-Promoting Objective for Dialogue", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Why likelihood makes bots generic · NAACL 2015 · Li, Galley, Brockett, Gao, Dolan", { "font-size": 17, fill: C.sub });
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