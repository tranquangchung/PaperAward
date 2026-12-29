(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", pur: "#9d7bd8" };
  function S(tag, attrs, parent) { var e = document.createElementNS(NS, tag); if (attrs) { for (var k in attrs) e.setAttribute(k, attrs[k]); } if (parent) parent.appendChild(e); return e; }
  function TX(parent, x, y, str, attrs) { var a = attrs || {}; a.x = x; a.y = y; var t = S("text", a, parent); t.textContent = str; return t; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function BOX(g, x, y, w, h, stroke, fill) { return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: fill || "#141b23", stroke: stroke || C.line, "stroke-width": 1.5 }, g); }
  function ARR(g, x1, y1, x2, y2, col) {
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, grp);
    var ang = Math.atan2(y2 - y1, x2 - x1), ah = 9;
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - ah * Math.cos(ang - 0.45)) + "," + (y2 - ah * Math.sin(ang - 0.45)) + " " + (x2 - ah * Math.cos(ang + 0.45)) + "," + (y2 - ah * Math.sin(ang + 0.45)) , fill: col || C.dim }, grp);
    return grp;
  }
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  var DUR = 2600, HOLD = 500;

  // ---- Scene 1: the problem ----
  step("The problem: summaries drift from their source", "Is every summary claim supported by the document? Off-the-shelf NLI scored barely above chance (Kryscinski 2020).", function (g) {
    var cards = [
      { x: 150, v: ">70%", l1: "of generated summaries", l2: "inconsistent in some scenarios", col: C.red },
      { x: 480, v: "20–30%", l1: "XSum summaries are consistent", l2: "(Maynez et al., 2020)", col: C.orange },
      { x: 810, v: "52%", l1: "off-the-shelf NLI accuracy", l2: "≈ random guessing", col: C.dim }
    ];
    var grps = [];
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i], grp = S("g", { opacity: 0 }, g);
      BOX(grp, c.x - 120, 130, 240, 150, c.col);
      TX(grp, c.x, 195, c.v, { fill: c.col, "font-size": 40, "font-weight": 800, "text-anchor": "middle" });
      TX(grp, c.x, 230, c.l1, { fill: C.ink, "font-size": 12.5, "text-anchor": "middle" });
      TX(grp, c.x, 250, c.l2, { fill: C.dim, "font-size": 12, "text-anchor": "middle" });
      grps.push(grp);
    }
    var re = TX(g, 480, 350, "Re-ranking with NLI made things worse (Falke 2019) → maybe NLI is wrong here?", { fill: C.sub, "font-size": 15, "text-anchor": "middle", opacity: 0 });
    var q = TX(g, 480, 410, "No — the input granularity was wrong.", { fill: C.teal, "font-size": 20, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (t) {
        for (var i = 0; i < grps.length; i++) grps[i].setAttribute("opacity", clamp((t - 0.08 * i) / 0.2, 0, 1));
        re.setAttribute("opacity", clamp((t - 0.45) / 0.18, 0, 1));
        q.setAttribute("opacity", clamp((t - 0.68) / 0.18, 0, 1));
      }
    };
  });

  // ---- Scene 2: the granularity trap (Figure 1) ----
  step("The granularity trap: whole document hides the error", "Figure 1: document-level NLI says 0.91 entailment ✗; sentence pairs expose the unsupported summary sentence ✓.", function (g) {
    TX(g, 90, 118, "DOCUMENT", { fill: C.sub, "font-size": 13, "font-weight": 700 });
    var docs = [
      { t: "D1 · The Mars polar regions are covered in ice." },
      { t: "D2 · Ice deposits sit atop vast water reservoirs." },
      { t: "D3 · Scientists mapped Planitia for future landings." },
      { t: "D4 · The terrain is flat and rock-poor." }
    ];
    var dgs = [];
    for (var i = 0; i < docs.length; i++) {
      var grp = S("g", { opacity: 0 }, g);
      BOX(grp, 80, 132 + i * 46, 330, 38, C.line);
      TX(grp, 96, 156 + i * 46, docs[i].t, { fill: C.ink, "font-size": 12.5 });
      dgs.push(grp);
    }
    TX(g, 560, 118, "SUMMARY", { fill: C.sub, "font-size": 13, "font-weight": 700 });
    var sums = [
      { t: "S1 · Polar ice covers Mars.", bad: false },
      { t: "S2 · Water lies beneath the ice.", bad: false },
      { t: "S3 · Aliens built the ice caps.", bad: true }
    ];
    var sgs = [];
    for (var j = 0; j < sums.length; j++) {
      var sgrp = S("g", { opacity: 0 }, g);
      BOX(sgrp, 550, 132 + j * 46, 330, 38, sums[j].bad ? C.red : C.line);
      TX(sgrp, 566, 156 + j * 46, sums[j].t, { fill: sums[j].bad ? C.red : C.ink, "font-size": 12.5 });
      sgs.push(sgrp);
    }
    var badTag = TX(g, 880, 256, "✗ unsupported", { fill: C.red, "font-size": 12, "text-anchor": "end", opacity: 0 });
    var vDoc = S("g", { opacity: 0 }, g);
    BOX(vDoc, 120, 350, 340, 96, C.red);
    TX(vDoc, 290, 382, "WHOLE DOCUMENT → NLI", { fill: C.sub, "font-size": 12, "font-weight": 700, "text-anchor": "middle" });
    TX(vDoc, 290, 416, "0.91 entailment ✗ missed", { fill: C.red, "font-size": 19, "font-weight": 800, "text-anchor": "middle" });
    var vPair = S("g", { opacity: 0 }, g);
    BOX(vPair, 520, 350, 340, 96, C.teal);
    TX(vPair, 690, 382, "SENTENCE PAIRS → max on S3", { fill: C.sub, "font-size": 12, "font-weight": 700, "text-anchor": "middle" });
    TX(vPair, 690, 416, "0.04 ✓ caught it", { fill: C.teal, "font-size": 19, "font-weight": 800, "text-anchor": "middle" });
    var a1 = ARR(g, 290, 320, 290, 346, C.dim);
    var a2 = ARR(g, 690, 320, 690, 346, C.dim);
    return {
      update: function (t) {
        for (var i = 0; i < dgs.length; i++) dgs[i].setAttribute("opacity", clamp((t - 0.05 * i) / 0.12, 0, 1));
        for (var j = 0; j < sgs.length; j++) sgs[j].setAttribute("opacity", clamp((t - 0.2 + 0.06 * j) / 0.12, 0, 1));
        badTag.setAttribute("opacity", clamp((t - 0.42) / 0.1, 0, 1));
        a1.setAttribute("opacity", clamp((t - 0.5) / 0.1, 0, 1));
        a2.setAttribute("opacity", clamp((t - 0.5) / 0.1, 0, 1));
        vDoc.setAttribute("opacity", clamp((t - 0.55) / 0.15, 0, 1));
        vPair.setAttribute("opacity", clamp((t - 0.72) / 0.15, 0, 1));
      }
    };
  });

  // ---- Scene 3: two aggregators over the pair matrix ----
  step("Two ways to read the NLI pair matrix", "Each sentence pair → one entailment score. ZS averages column maxima; Conv adds a trained 1-D convolution.", function (g) {
    var M = [[0.02, 0.02, 0.04], [0.98, 0.0, 0.0], [0.43, 0.99, 0.0], [0.0, 0.0, 0.01]];
    var x0 = 70, y0 = 170, cw = 78, ch = 42;
    TX(g, x0 + 160, 130, "NLI PAIR MATRIX (entailment P)", { fill: C.sub, "font-size": 13, "font-weight": 700, "text-anchor": "middle" });
    for (var j = 0; j < 3; j++) TX(g, x0 + cw * j + cw / 2, y0 - 12, "S" + (j + 1), { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
    for (var i = 0; i < 4; i++) TX(g, x0 - 14, y0 + ch * i + ch / 2 + 4, "D" + (i + 1), { fill: C.sub, "font-size": 12, "text-anchor": "end" });
    var cells = [];
    for (var i2 = 0; i2 < 4; i2++) {
      for (var j2 = 0; j2 < 3; j2++) {
        var v = M[i2][j2];
        var grp = S("g", { opacity: 0 }, g);
        var col = v > 0.9 ? C.teal : v > 0.3 ? C.blue : "#1a222c";
        S("rect", { x: x0 + j2 * cw + 2, y: y0 + i2 * ch + 2, width: cw - 4, height: ch - 4, rx: 6, fill: col, stroke: C.line }, grp);
        TX(grp, x0 + j2 * cw + cw / 2, y0 + i2 * ch + ch / 2 + 5, v.toFixed(2), { fill: v > 0.3 ? "#0e1217" : C.dim, "font-size": 12.5, "text-anchor": "middle", "font-weight": v > 0.9 ? 800 : 400 });
        cells.push(grp);
      }
    }
    var zs = S("g", { opacity: 0 }, g);
    BOX(zs, 400, 140, 490, 108, C.blue);
    TX(zs, 416, 166, "SUMMAC ZS — no training", { fill: C.blue, "font-size": 13, "font-weight": 800 });
    TX(zs, 416, 196, "take max of each column:  [0.98, 0.99, 0.04]", { fill: C.ink, "font-size": 14 });
    TX(zs, 416, 224, "average → 0.67   (drop S3: 0.985)", { fill: C.ink, "font-size": 14 });
    var cv = S("g", { opacity: 0 }, g);
    BOX(cv, 400, 264, 490, 108, C.pur);
    TX(cv, 416, 290, "SUMMAC CONV — trained (H = 50 bins)", { fill: C.pur, "font-size": 13, "font-weight": 800 });
    TX(cv, 416, 320, "bin each column into a histogram,", { fill: C.ink, "font-size": 14 });
    TX(cv, 416, 344, "1-D convolution across columns, then average", { fill: C.ink, "font-size": 14 });
    var note = TX(g, 645, 420, "The bad column (S3 = 0.04) drags the score down in both.", { fill: C.orange, "font-size": 15, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (t) {
        for (var k = 0; k < cells.length; k++) cells[k].setAttribute("opacity", clamp((t - 0.03 * k) / 0.08, 0, 1));
        zs.setAttribute("opacity", clamp((t - 0.5) / 0.16, 0, 1));
        cv.setAttribute("opacity", clamp((t - 0.7) / 0.16, 0, 1));
        note.setAttribute("opacity", clamp((t - 0.88) / 0.1, 0, 1));
      }
    };
  });

  // ---- Scene 4: benchmark bars ----
  step("Benchmark: balanced accuracy over six datasets", "Average balanced accuracy (Table 2). SummaC Conv reaches 74.4% — the best of 8 models — at ~433 docs/min.", function (g) {
    var rows = [
      { l: "NER-Overlap", v: 56.8, col: C.dim },
      { l: "MNLI-doc", v: 61.3, col: C.dim },
      { l: "DAE", v: 64.2, col: C.dim },
      { l: "QuestEval", v: 69.4, col: C.blue },
      { l: "SummaC ZS", v: 72.1, col: C.teal },
      { l: "SummaC Conv", v: 74.4, col: C.teal }
    ];
    var x0 = 250, y0 = 100, rh = 52, bw = 620;
    var bars = [];
    for (var i = 0; i < rows.length; i++) {
      var grp = S("g", { opacity: 0 }, g);
      TX(grp, x0 - 12, y0 + i * rh + 26, rows[i].l, { fill: rows[i].col === C.dim ? C.sub : C.ink, "font-size": 14, "text-anchor": "end", "font-weight": rows[i].col === C.teal ? 800 : 400 });
      S("rect", { x: x0, y: y0 + i * rh + 8, width: bw, height: 24, rx: 6, fill: "#141b23" }, grp);
      var fill = S("rect", { x: x0, y: y0 + i * rh + 8, width: 0, height: 24, rx: 6, fill: rows[i].col }, grp);
      var val = TX(grp, x0 + 10, y0 + i * rh + 26, "", { fill: C.ink, "font-size": 13, "font-weight": 700 });
      bars.push({ grp: grp, fill: fill, val: val, r: rows[i] });
    }
    var foot = TX(g, 560, 460, "≈433 docs/min — ~10× faster than question-answering metrics", { fill: C.orange, "font-size": 15, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (t) {
        for (var i = 0; i < bars.length; i++) {
          var b = bars[i];
          b.grp.setAttribute("opacity", clamp((t - 0.06 * i) / 0.1, 0, 1));
          var p = ease(clamp((t - 0.1 - 0.06 * i) / 0.25, 0, 1));
          b.fill.setAttribute("width", bw * (b.r.v / 100) * p);
          b.val.textContent = (b.r.v * p).toFixed(1) + "%";
          b.val.setAttribute("x", x0 + bw * (b.r.v / 100) * p + 10);
        }
        foot.setAttribute("opacity", clamp((t - 0.75) / 0.15, 0, 1));
      }
    };
  });

  // ---- Scene 5: takeaways ----
  step("Takeaways", "Granularity was the whole story: NLI was never the broken piece.", function (g) {
    var bullets = [
      { n: "1", t: "Match granularity: score sentence pairs, not whole documents.", col: C.teal },
      { n: "2", t: "Aggregate smartly: ZS is free; Conv adds a small trained layer.", col: C.blue },
      { n: "3", t: "Best of 8 on the 6-dataset benchmark (74.4%), 10× faster than QAG.", col: C.orange }
    ];
    var grps = [];
    for (var i = 0; i < bullets.length; i++) {
      var b = bullets[i], grp = S("g", { opacity: 0 }, g);
      S("circle", { cx: 170, cy: 165 + i * 92, r: 24, fill: "none", stroke: b.col, "stroke-width": 2.5 }, grp);
      TX(grp, 170, 173 + i * 92, b.n, { fill: b.col, "font-size": 22, "font-weight": 800, "text-anchor": "middle" });
      TX(grp, 220, 172 + i * 92, b.t, { fill: C.ink, "font-size": 17 });
      grps.push(grp);
    }
    var end = TX(g, 480, 452, "NLI works for inconsistency detection — it just needed the right input.", { fill: C.teal, "font-size": 17, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (t) {
        for (var i = 0; i < grps.length; i++) grps[i].setAttribute("opacity", clamp((t - 0.12 * i) / 0.18, 0, 1));
        end.setAttribute("opacity", clamp((t - 0.6) / 0.2, 0, 1));
      }
    };
  });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var wrap = document.createElement("div");
    wrap.style.position = "relative";
    wrap.style.width = "100%";
    el.appendChild(wrap);
    var svg = S("svg", { viewBox: "0 0 960 540" }, wrap);
    svg.style.width = "100%";
    svg.style.display = "block";
    svg.style.background = C.bg;
    svg.style.borderRadius = "12px";
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var titleTx = TX(svg, 40, 54, "", { fill: C.ink, "font-size": 26, "font-weight": 800 });
    var sceneG = S("g", {}, svg);
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { fill: C.sub, "font-size": 14 });
    var nav = document.createElement("div");
    nav.style.display = "flex";
    nav.style.gap = "8px";
    nav.style.alignItems = "center";
    nav.style.marginTop = "8px";
    wrap.appendChild(nav);
    function btn(label, onclick) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.background = "#141b23";
      b.style.color = "#eef3f8";
      b.style.border = "1px solid #27313d";
      b.style.borderRadius = "8px";
      b.style.padding = "6px 14px";
      b.style.fontSize = "13px";
      b.style.cursor = "pointer";
      b.onclick = onclick;
      nav.appendChild(b);
      return b;
    }
    btn("◀ Prev", function () { show(Math.max(0, idx - 1)); });
    var pauseB = btn("Pause", function () {
      playing = !playing;
      pauseB.textContent = playing ? "Pause" : "Play";
      if (playing) t0 = performance.now() - DUR * 0.5;
    });
    btn("Next ▶", function () { show(Math.min(STEPS.length - 1, idx + 1)); });
    var cnt = document.createElement("span");
    cnt.style.color = "#9aa8b6";
    cnt.style.fontSize = "12px";
    cnt.style.marginLeft = "auto";
    nav.appendChild(cnt);
    var idx = 0, playing = true, raf = 0, t0 = 0, cur = null;
    var params = new URLSearchParams(location.search);
    var q = parseInt(params.get("step"), 10);
    if (q >= 1 && q <= STEPS.length) idx = q - 1;
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function show(i) {
      idx = i;
      while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild);
      var s = STEPS[idx];
      titleTx.textContent = s.title || STEPS[idx].caption;
      footerTx.textContent = s.footer;
      cnt.textContent = (idx + 1) + " / " + STEPS.length;
      cur = s.build(sceneG);
      t0 = performance.now();
      if (!playing || reduced) { cur.update(1); }
    }
    function loop(now) {
      raf = requestAnimationFrame(loop);
      if (!cur) return;
      var t = (now - t0) / DUR;
      if (t >= 1) {
        cur.update(1);
        if (playing && now - t0 > DUR + HOLD) show(idx + 1);
      } else {
        cur.update(reduced ? 1 : t);
      }
    }
    if (reduced) { playing = false; pauseB.textContent = "Play"; }
    show(idx);
    raf = requestAnimationFrame(loop);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; };
  }
  window.PaperAnim = { mount: mount };
})();