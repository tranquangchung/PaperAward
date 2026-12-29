(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", pur: "#9d7bd8" };
  function S(tag, attrs, parent) { var e = document.createElementNS(NS, tag); if (attrs) { for (var k in attrs) e.setAttribute(k, attrs[k]); } if (parent) parent.appendChild(e); return e; }
  function TX(parent, x, y, str, attrs) { var a = attrs || {}; a.x = x; a.y = y; var t = S("text", a, parent); t.textContent = str; return t; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function BOX(g, x, y, w, h, stroke, fill) { return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: fill || "#141b23", stroke: stroke || C.line, "stroke-width": 1.5 }, g); }
  function ARR(g, x1, y1, x2, y2, col) {
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, grp);
    var ang = Math.atan2(y2 - y1, x2 - x1), ah = 9;
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - ah * Math.cos(ang - 0.45)) + "," + (y2 - ah * Math.sin(ang - 0.45)) + " " + (x2 - ah * Math.cos(ang + 0.45)) + "," + (y2 - ah * Math.sin(ang + 0.45)), fill: col || C.dim }, grp);
    return grp;
  }
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  var DUR = 2600, HOLD = 500;

  // ---- Scene 1: why analyze a black box ----
  step("Why analyze a black box?", "Belinkov & Glass (TACL 2019): six families of questions asked about trained NLP models.", function (g) {
    var g1 = S("g", { opacity: 0 }, g);
    BOX(g1, 70, 160, 190, 76, C.blue);
    TX(g1, 165, 192, "English input", { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle" });
    TX(g1, 165, 214, "\"The cat sat.\"", { fill: C.dim, "font-size": 12, "text-anchor": "middle" });
    BOX(g1, 360, 140, 240, 116, C.teal);
    TX(g1, 480, 176, "NMT model", { fill: C.teal, "font-size": 17, "font-weight": 700, "text-anchor": "middle" });
    TX(g1, 480, 200, "end-to-end trained", { fill: C.ink, "font-size": 12.5, "text-anchor": "middle" });
    TX(g1, 480, 220, "stack of layers", { fill: C.dim, "font-size": 12, "text-anchor": "middle" });
    BOX(g1, 700, 160, 190, 76, C.pur);
    TX(g1, 795, 192, "French output", { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle" });
    TX(g1, 795, 214, "\"Le chat s'est assis.\"", { fill: C.dim, "font-size": 12, "text-anchor": "middle" });
    var a1 = ARR(g1, 262, 198, 356, 198, C.dim);
    var a2 = ARR(g1, 604, 198, 696, 198, C.dim);
    var q = TX(g, 480, 306, "It translates well — but what does it actually know?", { fill: C.ink, "font-size": 17, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
    var themes = [
      { t: "probing classifiers", c: C.teal }, { t: "visualization", c: C.blue }, { t: "challenge sets", c: C.orange },
      { t: "adversarial attacks", c: C.red }, { t: "explanations", c: C.pur }, { t: "other analyses", c: C.sub }
    ];
    var chg = [];
    for (var i = 0; i < themes.length; i++) {
      var cx = 65 + (i % 3) * 280, cy = 340 + Math.floor(i / 3) * 62;
      var cg = S("g", { opacity: 0 }, g);
      BOX(cg, cx, cy, 260, 46, themes[i].c);
      TX(cg, cx + 130, cy + 29, themes[i].t, { fill: themes[i].c, "font-size": 14, "font-weight": 700, "text-anchor": "middle" });
      chg.push(cg);
    }
    return {
      update: function (t) {
        g1.setAttribute("opacity", clamp(t / 0.15, 0, 1));
        a1.setAttribute("opacity", clamp((t - 0.15) / 0.1, 0, 1));
        a2.setAttribute("opacity", clamp((t - 0.2) / 0.1, 0, 1));
        q.setAttribute("opacity", clamp((t - 0.3) / 0.12, 0, 1));
        for (var k = 0; k < chg.length; k++) chg[k].setAttribute("opacity", clamp((t - 0.42 - 0.08 * k) / 0.1, 0, 1));
      }
    };
  });

  // ---- Scene 2: the probing recipe ----
  step("The probing recipe", "Freeze the model, record hidden states, attach a diagnostic classifier (§2.1).", function (g) {
    var steps = [
      { n: "1 · Train", d1: "end-to-end on", d2: "the task", c: C.blue },
      { n: "2 · Freeze", d1: "weights locked,", d2: "no gradients", c: C.orange },
      { n: "3 · Record", d1: "hidden states on", d2: "an annotated corpus", c: C.teal },
      { n: "4 · Probe", d1: "small classifier", d2: "on the states", c: C.pur },
      { n: "5 · Score", d1: "how well can it", d2: "recover the property?", c: C.red }
    ];
    var grps = [];
    for (var i = 0; i < steps.length; i++) {
      var s = steps[i], grp = S("g", { opacity: 0 }, g);
      var x = 40 + i * 180;
      BOX(grp, x, 120, 158, 96, s.c);
      TX(grp, x + 79, 150, s.n, { fill: s.c, "font-size": 15, "font-weight": 700, "text-anchor": "middle" });
      TX(grp, x + 79, 174, s.d1, { fill: C.sub, "font-size": 11.5, "text-anchor": "middle" });
      TX(grp, x + 79, 192, s.d2, { fill: C.sub, "font-size": 11.5, "text-anchor": "middle" });
      grps.push(grp);
      if (i < 4) ARR(g, x + 160, 168, x + 176, 168, C.dim);
    }
    var call = S("g", { opacity: 0 }, g);
    BOX(call, 120, 270, 720, 150, C.line);
    TX(call, 480, 322, "probe score = g( f(x) )", { fill: C.teal, "font-size": 26, "font-weight": 800, "text-anchor": "middle" });
    TX(call, 480, 354, "f = frozen model · g = auxiliary classifier · x = hidden state", { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
    TX(call, 480, 382, "if a tiny readout can recover the property, the information is there", { fill: C.dim, "font-size": 12.5, "text-anchor": "middle" });
    var ex = TX(g, 480, 462, "Example: tense on a frozen NMT encoder — the probe scores ~90%. Next scene: reality check.", { fill: C.ink, "font-size": 13.5, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (t) {
        for (var k = 0; k < grps.length; k++) grps[k].setAttribute("opacity", clamp((t - 0.06 * k) / 0.12, 0, 1));
        call.setAttribute("opacity", clamp((t - 0.5) / 0.15, 0, 1));
        ex.setAttribute("opacity", clamp((t - 0.78) / 0.12, 0, 1));
      }
    };
  });

  // ---- Scene 3: captured ≠ used ----
  step("Captured ≠ used", "Vanmassenhove et al. (2017): tense is readable in the encodings — but the translations miss it.", function (g) {
    var base = 430, maxh = 270;
    S("line", { x1: 140, y1: base, x2: 820, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
    var bars = [
      { x: 240, v: 90, lab: "~90%", col: C.teal, l1: "probe on frozen", l2: "encodings" },
      { x: 560, v: 79, lab: "79%", col: C.red, l1: "correct tense in", l2: "actual translations" }
    ];
    for (var i = 0; i < bars.length; i++) {
      var b = bars[i];
      b.rect = S("rect", { x: b.x, y: base, width: 120, height: 0, rx: 4, fill: b.col, opacity: 0.85 }, g);
      b.labTx = TX(g, b.x + 60, base - b.v / 100 * maxh - 12, b.lab, { fill: b.col, "font-size": 26, "font-weight": 800, "text-anchor": "middle", opacity: 0 });
      TX(g, b.x + 60, base + 24, b.l1, { fill: C.sub, "font-size": 12.5, "text-anchor": "middle" });
      TX(g, b.x + 60, base + 42, b.l2, { fill: C.sub, "font-size": 12.5, "text-anchor": "middle" });
    }
    var gapTx = TX(g, 470, 230, "≈ 11 points", { fill: C.orange, "font-size": 20, "font-weight": 800, "text-anchor": "middle", opacity: 0 });
    var gapTx2 = TX(g, 470, 254, "lost during decoding", { fill: C.orange, "font-size": 13, "text-anchor": "middle", opacity: 0 });
    var dash = S("path", { d: "M 366 195 C 430 165, 510 165, 556 212", fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0 }, g);
    return {
      update: function (t) {
        var p = ease(clamp(t / 0.45, 0, 1));
        for (var i = 0; i < bars.length; i++) {
          var h = bars[i].v / 100 * maxh * p;
          bars[i].rect.setAttribute("y", base - h);
          bars[i].rect.setAttribute("height", h);
          bars[i].labTx.setAttribute("opacity", clamp((t - 0.4) / 0.12, 0, 1));
        }
        dash.setAttribute("opacity", clamp((t - 0.6) / 0.15, 0, 1));
        gapTx.setAttribute("opacity", clamp((t - 0.66) / 0.12, 0, 1));
        gapTx2.setAttribute("opacity", clamp((t - 0.72) / 0.12, 0, 1));
      }
    };
  });

  // ---- Scene 4: where information sits ----
  step("Where information sits", "Lower layers stay local, upper ones abstract (Shi et al. 2016) · probes measure presence, not use (§2.2).", function (g) {
    var rows = [
      { t: "Deeper probes don't change the trends", d: "stronger classifiers do not alter the results (§2.3)" },
      { t: "Frequent cases are learned", d: "harder agreement cases need direct supervision (Linzen 2016)" },
      { t: "Presence is not use", d: "recoverable information may still go unused downstream" }
    ];
    var rws = [];
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i], grp = S("g", { opacity: 0 }, g);
      TX(grp, 60, 160 + i * 100, "✓", { fill: C.teal, "font-size": 20, "font-weight": 700 });
      TX(grp, 90, 158 + i * 100, r.t, { fill: C.ink, "font-size": 15.5, "font-weight": 700 });
      TX(grp, 90, 182 + i * 100, r.d, { fill: C.sub, "font-size": 12.5 });
      rws.push(grp);
    }
    var stack = [
      { t: "upper layers", d: "abstract: syntax, structure", c: C.pur },
      { t: "middle layers", d: "mixed features", c: C.blue },
      { t: "lower layers", d: "local: morphology, words", c: C.teal },
      { t: "input / embeddings", d: "sounds, characters, tokens", c: C.dim }
    ];
    var sgs = [];
    for (var j = 0; j < stack.length; j++) {
      var s = stack[j], sg = S("g", { opacity: 0 }, g);
      BOX(sg, 530, 140 + j * 70, 350, 58, s.c);
      TX(sg, 550, 165 + j * 70, s.t, { fill: s.c, "font-size": 13.5, "font-weight": 700 });
      TX(sg, 550, 185 + j * 70, s.d, { fill: C.sub, "font-size": 12 });
      sgs.push(sg);
    }
    var arrow = ARR(g, 510, 388, 510, 152, C.sub);
    arrow.setAttribute("opacity", 0);
    var alab = TX(g, 495, 270, "local  →  abstract", { fill: C.sub, "font-size": 12, "text-anchor": "middle", opacity: 0, transform: "rotate(-90 495 270)" });
    return {
      update: function (t) {
        for (var k = 0; k < rws.length; k++) rws[k].setAttribute("opacity", clamp((t - 0.06 * k) / 0.12, 0, 1));
        for (var m = sgs.length - 1; m >= 0; m--) sgs[m].setAttribute("opacity", clamp((t - 0.3 - 0.09 * (sgs.length - 1 - m)) / 0.12, 0, 1));
        arrow.setAttribute("opacity", clamp((t - 0.6) / 0.12, 0, 1));
        alab.setAttribute("opacity", clamp((t - 0.66) / 0.12, 0, 1));
      }
    };
  });

  // ---- Scene 5: six themes, five open gaps ----
  step("Six themes, five open gaps", "A map of the field — and the to-do list the survey leaves for the next decade (§8).", function (g) {
    BOX(g, 40, 90, 420, 370, C.line);
    TX(g, 60, 124, "SIX THEMES", { fill: C.teal, "font-size": 14, "font-weight": 700 });
    var themes = ["probing classifiers", "visualization", "challenge sets", "adversarial attacks", "explanations", "other analyses"];
    var cols = [C.teal, C.blue, C.orange, C.red, C.pur, C.sub];
    var tgs = [];
    for (var i = 0; i < themes.length; i++) {
      var tg = S("g", { opacity: 0 }, g);
      S("circle", { cx: 70, cy: 160 + i * 46, r: 5, fill: cols[i] }, tg);
      TX(tg, 88, 165 + i * 46, themes[i], { fill: C.ink, "font-size": 15 });
      tgs.push(tg);
    }
    BOX(g, 500, 90, 420, 370, C.line);
    TX(g, 520, 124, "FIVE OPEN GAPS", { fill: C.orange, "font-size": 14, "font-weight": 700 });
    var gaps = ["no theory for picking auxiliary tasks", "evaluation is mostly qualitative", "few studies explain predictions", "English dominates the analyses", "more challenge sets beyond NLI & MT"];
    var ggs = [];
    for (var j = 0; j < gaps.length; j++) {
      var gg = S("g", { opacity: 0 }, g);
      TX(gg, 530, 168 + j * 56, (j + 1) + ".", { fill: C.orange, "font-size": 15, "font-weight": 700 });
      TX(gg, 552, 168 + j * 56, gaps[j], { fill: C.ink, "font-size": 14 });
      ggs.push(gg);
    }
    return {
      update: function (t) {
        for (var k = 0; k < tgs.length; k++) tgs[k].setAttribute("opacity", clamp((t - 0.05 * k) / 0.1, 0, 1));
        for (var m = 0; m < ggs.length; m++) ggs[m].setAttribute("opacity", clamp((t - 0.35 - 0.07 * m) / 0.1, 0, 1));
      }
    };
  });

  function mount(el) {
    if (el._pwaDestroy) { el._pwaDestroy(); }
    var wrap = document.createElement("div");
    wrap.style.cssText = "position:relative;width:100%;";
    var svg = S("svg", { viewBox: "0 0 960 540", style: "width:100%;display:block;background:" + C.bg + ";border-radius:12px;" });
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg, rx: 12 }, svg);
    var titleTx = TX(svg, 40, 54, "", { fill: C.ink, "font-size": 26, "font-weight": 800 });
    var sceneG = S("g", {}, svg);
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { fill: C.sub, "font-size": 14 });
    wrap.appendChild(svg);
    el.appendChild(wrap);
    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:8px;";
    function btn(label) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:#141b23;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;font-size:13px;cursor:pointer;";
      bar.appendChild(b);
      return b;
    }
    var prevB = btn("◀ Prev"), pauseB = btn("Pause"), nextB = btn("Next ▶");
    var cnt = document.createElement("span");
    cnt.style.cssText = "color:#9aa8b6;font-size:12px;margin-left:auto;";
    bar.appendChild(cnt);
    wrap.appendChild(bar);
    var idx = 0, playing = true, raf = 0, t0 = 0, cur = null;
    var params = new URLSearchParams(location.search);
    var q = parseInt(params.get("step"), 10);
    if (q >= 1 && q <= STEPS.length) idx = q - 1;
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function show(i) {
      idx = ((i % STEPS.length) + STEPS.length) % STEPS.length;
      if (sceneG) { while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild); }
      var s = STEPS[idx];
      titleTx.textContent = s.caption;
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
        if (playing && now - t0 > DUR + HOLD) { show(idx + 1); }
      } else {
        cur.update(reduced ? 1 : t);
      }
    }
    prevB.onclick = function () { show(idx - 1); };
    nextB.onclick = function () { show(idx + 1); };
    pauseB.onclick = function () {
      playing = !playing;
      pauseB.textContent = playing ? "Pause" : "Play";
      if (playing) t0 = performance.now() - DUR * 0.5;
    };
    if (reduced) { playing = false; pauseB.textContent = "Play"; }
    show(idx);
    raf = requestAnimationFrame(loop);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; };
  }
  window.PaperAnim = { mount: mount };
})();