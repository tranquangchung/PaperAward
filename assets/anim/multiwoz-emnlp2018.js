/* MultiWOZ - A Large-Scale Multi-Domain Wizard-of-Oz Dataset (EMNLP 2018) - animated explainer.
   Test page: .cache/anim-test-multiwoz-emnlp2018.html
<script src="assets/anim/multiwoz-emnlp2018.js"></script> */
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

  /* ---- Scene 1: corpus scale, Table 1 ---- */
  step("Table 1: MultiWOZ has 8,438 train dialogues - prior corpora have 600-2,425", "Budzianowski et al., EMNLP 2018 · Table 1", function (g) {
    var names = ["DSTC2", "SFX", "WOZ 2.0", "FRAMES", "KVRET", "M2M", "MultiWOZ"];
    var vals = [1612, 1006, 600, 1369, 2425, 1500, 8438];
    var txts = ["1,612", "1,006", "600", "1,369", "2,425", "1,500", "8,438"];
    var hdr = TX(g, 60, 130, "Training dialogues per corpus (Table 1)", { "font-size": 17, "font-weight": 700, fill: C.ink, opacity: 0 });
    var base = S("line", { x1: 60, y1: 420, x2: 900, y2: 420, stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
    var bars = [], labs = [], i;
    for (i = 0; i < 7; i++) {
      var col = i === 6 ? C.teal : C.blue;
      bars.push(bar(g, 85 + i * 118, 420, 70, col, vals[i], 8438, 250, txts[i]));
      labs.push(TX(g, 85 + i * 118 + 35, 444, names[i], { "font-size": 12, fill: i === 6 ? C.teal : C.sub, "text-anchor": "middle", "font-weight": i === 6 ? 700 : 400, opacity: 0 }));
    }
    var take = TX(g, 60, 476, "8,438 train dialogues vs 600-2,425 before - an order of magnitude", { "font-size": 13, fill: C.sub, opacity: 0 });
    return { update: function (e) {
      show([hdr, base], clamp(e / 0.1, 0, 1));
      for (var j = 0; j < 7; j++) {
        var v = clamp((e - 0.1 - j * 0.06) / 0.25, 0, 1);
        show([bars[j].rect, bars[j].val], v > 0 ? 1 : 0);
        bars[j].set(v);
        show(labs[j], clamp((e - 0.1 - j * 0.06) / 0.1, 0, 1));
      }
      show(take, clamp((e - 0.72) / 0.15, 0, 1));
    } };
  });

  /* ---- Scene 2: collection pipeline ---- */
  step("Five-step pipeline: templates, gradual goals, WOZ dialogues, form belief, screened acts", "Budzianowski et al., EMNLP 2018 · Section 3", function (g) {
    var hdr = TX(g, 60, 130, "From crowd workers to a labeled corpus", { "font-size": 17, "font-weight": 700, fill: C.ink, opacity: 0 });
    var labels = ["1. Sample task\ntemplate", "2. Reveal goal\ngradually", "3. Wizard-of-Oz\ndialogue", "4. Form fills\nbelief state", "5. Screened\nact labels"];
    var cols = [C.blue, C.blue, C.teal, C.orange, C.orange];
    var bx = [], ar = [], i;
    for (i = 0; i < 5; i++) bx.push(box(g, 30 + i * 185, 170, 160, 74, labels[i], cols[i], 13));
    for (i = 0; i < 4; i++) ar.push(arrow(g, 30 + i * 185 + 160, 207, 30 + (i + 1) * 185, 207, C.dim));
    var dets = [
      "Templates sample 2-4 domains; only Hotel / Restaurant / Taxi / Train are bookable",
      "Goals disclosed gradually over turns; some constraints unmatchable on purpose",
      "A wizard plays the system, answering the user from a persistent web form",
      "Form entries ARE the belief state - no separate annotation pass needed",
      "Two-phase worker screening; agreement checked before labels are kept"
    ];
    var dl = [];
    for (i = 0; i < 5; i++) dl.push(TX(g, 40, 300 + i * 28, dets[i], { "font-size": 12.5, fill: C.sub, opacity: 0 }));
    var take = TX(g, 40, 466, "Result: 10,438 dialogues with belief states and dialogue acts", { "font-size": 14, "font-weight": 700, fill: C.teal, opacity: 0 });
    return { update: function (e) {
      show(hdr, clamp(e / 0.08, 0, 1));
      for (var j = 0; j < 5; j++) {
        show(bx[j], clamp((e - 0.08 - j * 0.09) / 0.1, 0, 1));
        if (j < 4) show(ar[j], clamp((e - 0.14 - j * 0.09) / 0.06, 0, 1));
        show(dl[j], clamp((e - 0.2 - j * 0.09) / 0.1, 0, 1));
      }
      show(take, clamp((e - 0.75) / 0.15, 0, 1));
    } };
  });

  /* ---- Scene 3: wizard form = belief state ---- */
  step("The wizard's persistent form IS the belief-state annotation - recorded for free", "Budzianowski et al., EMNLP 2018 · Section 3.2", function (g) {
    var hdr = TX(g, 60, 130, "One turn, two views: what the user hears, what the wizard fills", { "font-size": 16, "font-weight": 700, fill: C.ink, opacity: 0 });
    var u1 = box(g, 60, 160, 400, 46, "user: I want a cheap place to stay in the centre", C.blue, 13);
    var u2 = box(g, 60, 222, 400, 60, "wizard: I found 3 cheap hotels\nin the centre. Want postcodes?", C.teal, 13);
    var fr = S("rect", { x: 540, y: 160, width: 350, height: 200, rx: 10, fill: "#131a22", stroke: C.orange, "stroke-width": 1.5, opacity: 0 }, g);
    var fh = TX(g, 715, 188, "Wizard's live form (belief state)", { "font-size": 13.5, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
    var rows = [
      ["domain:", "hotel", 1], ["area:", "centre", 1], ["pricerange:", "cheap", 1],
      ["hotel type:", "-", 0], ["parking:", "-", 0]
    ];
    var rl = [], i;
    for (i = 0; i < rows.length; i++) {
      var ry = 218 + i * 28;
      rl.push(TX(g, 565, ry, rows[i][0], { "font-size": 12.5, fill: C.sub, opacity: 0 }));
      rl.push(TX(g, 720, ry, rows[i][1], { "font-size": 12.5, "font-weight": 700, fill: rows[i][2] ? C.teal : C.dim, opacity: 0 }));
    }
    var act = TX(g, 480, 412, "Annotated act for the wizard turn:  inform(domain=hotel, pricerange=cheap)", { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var take = TX(g, 480, 448, "Belief states come free - the form IS the annotation, no second pass", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return { update: function (e) {
      show(hdr, clamp(e / 0.1, 0, 1));
      show(u1, clamp((e - 0.1) / 0.12, 0, 1));
      show(u2, clamp((e - 0.24) / 0.12, 0, 1));
      show(fr, clamp((e - 0.3) / 0.12, 0, 1));
      show(fh, clamp((e - 0.36) / 0.1, 0, 1));
      for (var j = 0; j < rows.length; j++) show([rl[2 * j], rl[2 * j + 1]], clamp((e - 0.42 - j * 0.07) / 0.08, 0, 1));
      show(act, clamp((e - 0.8) / 0.1, 0, 1));
      show(take, clamp((e - 0.88) / 0.1, 0, 1));
    } };
  });
  /* ---- Scene 4: corpus snapshot tiles ---- */
  step("Corpus snapshot: 10,438 dialogues, 115,434 turns, 1,249 workers, 7 domains", "Budzianowski et al., EMNLP 2018 · Sections 3-4", function (g) {
    function tile(x, y, big, s1, s2, col) {
      var r = S("rect", { x: x, y: y, width: 195, height: 108, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
      var b = TX(g, x + 97, y + 40, big, { "font-size": big.length > 7 ? 20 : 24, "font-weight": 800, fill: col || C.teal, "text-anchor": "middle", opacity: 0 });
      var a = TX(g, x + 97, y + 66, s1, { "font-size": 11.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var c = TX(g, x + 97, y + 86, s2, { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return [r, b, a, c];
    }
    var xs = [55, 283, 511, 739];
    var t1 = tile(xs[0], 140, "10,438", "dialogues", "3,406 single + 7,032 multi", C.teal);
    var t2 = tile(xs[1], 140, "115,434", "turns", "avg 8.93 single, 15.39 multi", C.teal);
    var t3 = tile(xs[2], 140, "1,249", "crowd workers", "1,490,615 tokens", C.blue);
    var t4 = tile(xs[3], 140, "7", "domains", "3 info · 4 booking", C.blue);
    var t5 = tile(xs[0], 282, "~60%", "of turns multi-act", "more than one dialogue act", C.orange);
    var t6 = tile(xs[1], 282, "8 -> 13", "acts in the set", "grew during collection", C.orange);
    var t7 = tile(xs[2], 282, "0.704", "Fleiss kappa", "first act-annotation trial", C.blue);
    var t8 = tile(xs[3], 282, "4,510", "slot values", "24 slots · 7-domain ontology", C.blue);
    var take = TX(g, 55, 452, "About 70% of dialogues run longer than 10 turns - far richer than prior corpora", { "font-size": 13.5, fill: C.sub, opacity: 0 });
    var all = [t1, t2, t3, t4, t5, t6, t7, t8];
    return { update: function (e) {
      for (var j = 0; j < 8; j++) show(all[j], clamp((e - 0.06 - j * 0.08) / 0.12, 0, 1));
      show(take, clamp((e - 0.78) / 0.15, 0, 1));
    } };
  });

  /* ---- Scene 5: benchmarks get harder ---- */
  step("Tables 3-4: joint goal and inform rate both drop when the corpus scales", "Budzianowski et al., EMNLP 2018 · Tables 3, 4", function (g) {
    var t1 = TX(g, 70, 132, "DST: joint goal accuracy (Table 3)", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 });
    var b1 = S("line", { x1: 70, y1: 400, x2: 440, y2: 400, stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
    var ba = bar(g, 120, 400, 90, C.blue, 85.5, 100, 190, "85.5");
    var bb = bar(g, 290, 400, 90, C.teal, 80.9, 100, 190, "80.9");
    var la = TX(g, 165, 424, "WOZ 2.0", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var lb = TX(g, 335, 424, "MultiWOZ", { "font-size": 12, fill: C.teal, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
    var t2 = TX(g, 520, 132, "NLG: inform rate (Table 4)", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 });
    var b2 = S("line", { x1: 520, y1: 400, x2: 890, y2: 400, stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
    var bc = bar(g, 570, 400, 90, C.blue, 99.17, 100, 190, "99.17");
    var bd = bar(g, 740, 400, 90, C.teal, 71.29, 100, 190, "71.29");
    var lc = TX(g, 615, 424, "cam676-trained", { "font-size": 11, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var ld = TX(g, 785, 424, "MultiWOZ-trained", { "font-size": 11, fill: C.teal, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
    var div = S("line", { x1: 480, y1: 150, x2: 480, y2: 440, stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
    var take = TX(g, 480, 466, "Bigger corpus, longer dialogues, more acts: every score falls", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return { update: function (e) {
      show([t1, b1, t2, b2, div], clamp(e / 0.12, 0, 1));
      show([ba.rect, ba.val, la], clamp((e - 0.12) / 0.2, 0, 1)); ba.set(clamp((e - 0.12) / 0.2, 0, 1));
      show([bb.rect, bb.val, lb], clamp((e - 0.3) / 0.2, 0, 1)); bb.set(clamp((e - 0.3) / 0.2, 0, 1));
      show([bc.rect, bc.val, lc], clamp((e - 0.48) / 0.2, 0, 1)); bc.set(clamp((e - 0.48) / 0.2, 0, 1));
      show([bd.rect, bd.val, ld], clamp((e - 0.66) / 0.2, 0, 1)); bd.set(clamp((e - 0.66) / 0.2, 0, 1));
      show(take, clamp((e - 0.85) / 0.12, 0, 1));
    } };
  });

  /* ---- Scene 6: headline ---- */
  step("Headline: 10,438 dialogues, 1.49M tokens, 7 domains - plus DST and NLG benchmarks", "Budzianowski et al., EMNLP 2018", function (g) {
    var h1 = TX(g, 480, 200, "10,438 dialogues", { "font-size": 44, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var h2 = TX(g, 480, 244, "An order of magnitude larger than any prior task-oriented corpus", { "font-size": 17, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var c1 = box(g, 110, 290, 220, 54, "1,490,615 tokens", C.blue, 15);
    var c2 = box(g, 370, 290, 220, 54, "115,434 turns", C.blue, 15);
    var c3 = box(g, 630, 290, 220, 54, "7 domains · 4,510 values", C.blue, 15);
    var b1 = TX(g, 480, 398, "Benchmarks included: belief-state tracking, act labeling, NLG", { "font-size": 14.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var b2 = TX(g, 480, 436, "DST joint goal 80.9 · Inform rate 71.29 - the new, harder baseline", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
    return { update: function (e) {
      show(h1, clamp(e / 0.15, 0, 1));
      show(h2, clamp((e - 0.15) / 0.15, 0, 1));
      show(c1, clamp((e - 0.35) / 0.12, 0, 1));
      show(c2, clamp((e - 0.47) / 0.12, 0, 1));
      show(c3, clamp((e - 0.59) / 0.12, 0, 1));
      show(b1, clamp((e - 0.72) / 0.12, 0, 1));
      show(b2, clamp((e - 0.84) / 0.12, 0, 1));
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
    TX(svg, 40, 54, "MultiWOZ: Large-Scale Task-Oriented Dialogues", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Wizard-of-Oz collection across 7 domains · EMNLP 2018 · Budzianowski et al.", { "font-size": 17, fill: C.sub });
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