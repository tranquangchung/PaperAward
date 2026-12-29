(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0" };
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
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - ah * Math.cos(ang - 0.45)) + "," + (y2 - ah * Math.sin(ang - 0.45)) + " " + (x2 - ah * Math.cos(ang + 0.45)) + "," + (y2 - ah * Math.sin(ang + 0.45)), fill: col || C.dim }, grp);
    return grp;
  }
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  var DUR = 2600, HOLD = 500;

  // ---- Scene 1: frozen benchmarks saturate ----
  step("Frozen benchmarks saturate — the data goes stale", "MNIST, GLUE, ImageNet, SQuAD, Switchboard all cross the human line by ~2020 (Fig. 1).", function (g) {
    var x0 = 130, x1 = 900, y0 = 420, y1 = 150;
    S("line", { x1: x0, y1: y0, x2: x1, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
    S("line", { x1: x0, y1: y0, x2: x0, y2: y1, stroke: C.line, "stroke-width": 1.5 }, g);
    var yrs = ["1997", "2005", "2013", "2020"];
    for (var i = 0; i < 4; i++) TX(g, x0 + 40 + i * 210, 445, yrs[i], { fill: C.dim, "font-size": 13, "text-anchor": "middle" });
    TX(g, 60, 200, "human", { fill: C.sub, "font-size": 12 });
    var hl = S("line", { x1: x0, y1: 195, x2: x1, y2: 195, stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "6 6", opacity: 0 }, g);
    TX(g, 890, 215, "human performance", { fill: C.orange, "font-size": 12, "text-anchor": "end", opacity: 0, class: "hl2" });
    var curves = [
      { d: "M 200 330 C 240 265, 280 215, 380 165", col: C.orange, nm: "MNIST", ly: 158, lx: 388, at: 0.0 },
      { d: "M 300 345 C 400 305, 490 240, 630 162", col: C.blue, nm: "SQuAD", ly: 160, lx: 638, at: 0.2 },
      { d: "M 390 362 C 510 325, 590 245, 730 168", col: C.teal, nm: "GLUE", ly: 172, lx: 738, at: 0.35 },
      { d: "M 430 352 C 550 312, 640 235, 800 175", col: C.red, nm: "Switchboard", ly: 172, lx: 808, at: 0.5 }
    ];
    var paths = [];
    for (var c2 = 0; c2 < curves.length; c2++) {
      var cv = curves[c2];
      var p = S("path", { d: cv.d, fill: "none", stroke: cv.col, "stroke-width": 3, "stroke-linecap": "round", pathLength: "1", "stroke-dasharray": "1", "stroke-dashoffset": "1" }, g);
      var lab = TX(g, cv.lx, cv.ly, cv.nm, { fill: cv.col, "font-size": 13, "font-weight": 700, opacity: 0 });
      paths.push({ p: p, lab: lab, at: cv.at });
    }
    var note = TX(g, 300, 395, "a frozen test set leaks into training corpora → scores overstate generalization", { fill: C.sub, "font-size": 13, opacity: 0 });
    return {
      update: function (t) {
        hl.setAttribute("opacity", clamp((t - 0.05) / 0.15, 0, 1));
        for (var i = 0; i < paths.length; i++) {
          var it = paths[i];
          var p = ease(clamp((t - it.at) / 0.35, 0, 1));
          it.p.setAttribute("stroke-dashoffset", String(1 - p));
          it.lab.setAttribute("opacity", clamp((t - it.at - 0.3) / 0.15, 0, 1));
        }
        var h2 = g.querySelector(".hl2"); if (h2) h2.setAttribute("opacity", clamp((t - 0.55) / 0.15, 0, 1));
        note.setAttribute("opacity", clamp((t - 0.65) / 0.15, 0, 1));
      }
    };
  });

  // ---- Scene 2: the Dynabench loop ----
  step("The Dynabench loop: collect against the strongest live model", "Deploy → annotate to fool it → human validation → retrain → repeat. All rounds are evaluated.", function (g) {
    var nodes = [
      { x: 120, y: 140, w: 210, h: 64, t1: "1 · Deploy target", t2: "best model behind fast API", col: C.teal },
      { x: 430, y: 140, w: 230, h: 64, t1: "2 · Annotate to fool it", t2: "live predictions + attribution", col: C.blue },
      { x: 730, y: 140, w: 190, h: 64, t1: "3 · Fooled?", t2: "true but adversarial?", col: C.orange },
      { x: 730, y: 330, w: 190, h: 64, t1: "4 · Human validate", t2: "second annotator approves", col: C.orange },
      { x: 430, y: 330, w: 230, h: 64, t1: "5 · Round dataset", t2: "validated errors only, released", col: C.teal },
      { x: 120, y: 330, w: 210, h: 64, t1: "6 · Retrain", t2: "next target on all data", col: C.blue }
    ];
    var groups = [];
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i], grp = S("g", { opacity: 0 }, g);
      BOX(grp, n.x, n.y, n.w, n.h, n.col);
      TX(grp, n.x + n.w / 2, n.y + 27, n.t1, { fill: n.col, "font-size": 15, "font-weight": 700, "text-anchor": "middle" });
      TX(grp, n.x + n.w / 2, n.y + 49, n.t2, { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
      groups.push(grp);
    }
    var arrows = [
      ARR(g, 330, 172, 428, 172, C.dim),
      ARR(g, 660, 172, 728, 172, C.dim),
      ARR(g, 825, 204, 825, 328, C.teal),
      ARR(g, 728, 362, 662, 362, C.dim),
      ARR(g, 428, 362, 332, 362, C.dim),
      ARR(g, 225, 328, 225, 206, C.orange)
    ];
    var yn = TX(g, 838, 270, "valid", { fill: C.teal, "font-size": 12, opacity: 0 });
    var loop2 = TX(g, 250, 268, "loop", { fill: C.orange, "font-size": 12, opacity: 0 });
    return {
      update: function (t) {
        for (var i = 0; i < groups.length; i++) groups[i].setAttribute("opacity", clamp((t - 0.08 * i) / 0.15, 0, 1));
        for (var j = 0; j < arrows.length; j++) arrows[j].setAttribute("opacity", clamp((t - 0.12 - 0.1 * j) / 0.15, 0, 1));
        yn.setAttribute("opacity", clamp((t - 0.75) / 0.15, 0, 1));
        loop2.setAttribute("opacity", clamp((t - 0.8) / 0.15, 0, 1));
      }
    };
  });

  // ---- Scene 3: model-in-the-loop interface ----
  step("Annotate with the model in the loop", "Sentiment task · goal: write a negative review that the model calls positive (Fig. 2).", function (g) {
    var panel = BOX(g, 60, 120, 560, 340, C.line);
    TX(g, 85, 152, "SENTIMENT ANALYSIS · find examples that fool the model", { fill: C.sub, "font-size": 13, "font-weight": 700 });
    TX(g, 85, 178, "Please pretend you are reviewing a place, product, book or movie.", { fill: C.dim, "font-size": 12 });
    var boxIn = BOX(g, 85, 195, 510, 88, C.blue, "#10161d");
    var toks = [
      { w: "This", x: 100 }, { w: "year's", x: 148 }, { w: "NAACL", x: 212 }, { w: "was", x: 282 },
      { w: "very", x: 330, hi: true }, { w: "different", x: 385 }, { w: "because", x: 480, hi: true },
      { w: "of", x: 555 }, { w: "Cov-", x: 585 }, { w: "id", x: 618 }
    ];
    var hl = [];
    for (var i = 0; i < toks.length; i++) {
      var tk = toks[i];
      if (tk.hi) hl.push(S("rect", { x: tk.x - 4, y: 224, width: tk.w.length * 9 + 8, height: 24, rx: 4, fill: C.red, opacity: 0 }, g));
    }
    var sent = TX(g, 100, 242, "This year's NAACL was very different because of Cov id", { fill: C.ink, "font-size": 15 });
    g.appendChild(sent);
    var pred = TX(g, 85, 320, "Model prediction:  positive", { fill: C.red, "font-size": 16, "font-weight": 700, opacity: 0 });
    var goal = TX(g, 400, 320, "goal: negative", { fill: C.teal, "font-size": 14, opacity: 0 });
    var fooled = TX(g, 85, 356, "Well done! You fooled the model.", { fill: C.teal, "font-size": 16, "font-weight": 700, opacity: 0 });
    var insp = TX(g, 85, 400, "Model Inspector: red tokens = gradient attribution for the error", { fill: C.sub, "font-size": 12, opacity: 0 });
    // pie chart: 93.79% success
    var cx = 790, cy = 260, r = 85, frac = 0.9379;
    var pie = S("circle", { cx: cx, cy: cy, r: r, fill: "none", stroke: C.line, "stroke-width": 34 }, g);
    var circ = 2 * Math.PI * r;
    var arc = S("circle", { cx: cx, cy: cy, r: r, fill: "none", stroke: C.teal, "stroke-width": 34, "stroke-dasharray": "0 " + circ, transform: "rotate(-90 " + cx + " " + cy + ")" }, g);
    var pieTx = TX(g, cx, cy + 6, "93.79%", { fill: C.ink, "font-size": 24, "font-weight": 800, "text-anchor": "middle", opacity: 0 });
    TX(g, cx, cy + 130, "of this annotator's attempts", { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
    TX(g, cx, cy + 148, "fooled the target model", { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
    return {
      update: function (t) {
        for (var i = 0; i < hl.length; i++) hl[i].setAttribute("opacity", 0.25 * clamp((t - 0.15) / 0.15, 0, 1));
        pred.setAttribute("opacity", clamp((t - 0.25) / 0.15, 0, 1));
        goal.setAttribute("opacity", clamp((t - 0.35) / 0.15, 0, 1));
        fooled.setAttribute("opacity", clamp((t - 0.45) / 0.15, 0, 1));
        var p = ease(clamp((t - 0.5) / 0.3, 0, 1));
        arc.setAttribute("stroke-dasharray", (frac * p * circ) + " " + circ);
        pieTx.setAttribute("opacity", clamp((t - 0.7) / 0.15, 0, 1));
        insp.setAttribute("opacity", clamp((t - 0.8) / 0.15, 0, 1));
      }
    };
  });

  // ---- Scene 4: ANLI rounds ----
  step("ANLI rounds: targets get harder every cycle", "R1 BERT-Large → R2/R3 RoBERTa-Large ensembles → R4 two-architecture ensemble + explanations.", function (g) {
    var rows = [
      { r: "Round 1", t: "single BERT-Large (SNLI + MNLI)", c: C.blue },
      { r: "Round 2 / 3", t: "RoBERTa-Large ensemble (SNLI, MNLI, FEVER, prior ANLI)", c: C.teal },
      { r: "Round 4", t: "ensemble of two architectures · diverse Wikipedia · explanations", c: C.orange }
    ];
    var rws = [];
    for (var i = 0; i < 3; i++) {
      var grp = S("g", { opacity: 0 }, g);
      BOX(grp, 60, 130 + i * 74, 840, 60, C.line);
      TX(grp, 85, 156 + i * 74, rows[i].r, { fill: rows[i].c, "font-size": 15, "font-weight": 700 });
      TX(grp, 85, 178 + i * 74, rows[i].t, { fill: C.sub, "font-size": 12.5 });
      rws.push(grp);
    }
    // bars: SOTA on SNLI/MNLI 90%+ vs <=50% on ANLI R2/R3
    var base = 430, bh = 0;
    TX(g, 60, 380, "SOTA accuracy:", { fill: C.ink, "font-size": 14, "font-weight": 700 });
    var b1 = S("rect", { x: 200, y: base - 30, width: 0.9 * 620, height: 30, rx: 6, fill: C.teal }, g);
    var b2 = S("rect", { x: 200, y: base + 10, width: 0.5 * 620, height: 30, rx: 6, fill: C.red }, g);
    var l1 = TX(g, 210, base - 10, "90%+ on SNLI / MNLI", { fill: "#0e1217", "font-size": 13, "font-weight": 700, opacity: 0 });
    var l2 = TX(g, 210, base + 30, "≤ 50% on ANLI rounds 2–3", { fill: "#0e1217", "font-size": 13, "font-weight": 700, opacity: 0 });
    var gpt = TX(g, 60, 490, "GPT-3 few-shot on ANLI: barely above random — the challenge survives scale.", { fill: C.sub, "font-size": 13, opacity: 0 });
    return {
      update: function (t) {
        for (var i = 0; i < rws.length; i++) rws[i].setAttribute("opacity", clamp((t - 0.1 * i) / 0.15, 0, 1));
        var p = ease(clamp((t - 0.35) / 0.3, 0, 1));
        b1.setAttribute("width", 0.9 * 620 * p);
        var p2 = ease(clamp((t - 0.5) / 0.3, 0, 1));
        b2.setAttribute("width", 0.5 * 620 * p2);
        l1.setAttribute("opacity", clamp((t - 0.6) / 0.15, 0, 1));
        l2.setAttribute("opacity", clamp((t - 0.72) / 0.15, 0, 1));
        gpt.setAttribute("opacity", clamp((t - 0.82) / 0.15, 0, 1));
      }
    };
  });

  // ---- Scene 5: Table 1 headline — vMER ----
  step("Table 1: validated model error rate across tasks", "vMER = share of human-validated model errors. Hate speech is the hardest collection.", function (g) {
    var vals = [33.24, 33.74, 35.00, 43.90];
    var names = ["NLI", "QA", "Sentiment", "Hate speech"];
    var counts = ["4 rounds · 170,294", "2 rounds · 36,406", "3 rounds · 19,975", "4 rounds · 41,255"];
    var cols = [C.blue, C.teal, C.orange, C.red];
    var scale = 5.5, base = 400, bw = 110, gap = 90, x0 = 130;
    S("line", { x1: x0 - 20, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
    var bars = [], vls = [], nms = [], cts = [];
    for (var i = 0; i < 4; i++) {
      var x = x0 + i * (bw + gap);
      var b = S("rect", { x: x, y: base, width: bw, height: 0, rx: 6, fill: cols[i] }, g);
      var v = TX(g, x + bw / 2, base - 10, vals[i].toFixed(2) + "%", { fill: C.ink, "font-size": 17, "font-weight": 800, "text-anchor": "middle", opacity: 0 });
      var n = TX(g, x + bw / 2, base + 26, names[i], { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
      var ct = TX(g, x + bw / 2, base + 46, counts[i], { fill: C.dim, "font-size": 11, "text-anchor": "middle", opacity: 0 });
      bars.push(b); vls.push(v); nms.push(n); cts.push(ct);
    }
    var note = TX(g, 130, 480, "vMER measures challenge within a task — not comparability across tasks.", { fill: C.sub, "font-size": 12.5, opacity: 0 });
    return {
      update: function (t) {
        for (var i = 0; i < 4; i++) {
          var p = ease(clamp((t - 0.08 * i) / 0.4, 0, 1));
          var h = vals[i] * scale * p;
          bars[i].setAttribute("y", base - h);
          bars[i].setAttribute("height", h);
          vls[i].setAttribute("opacity", clamp((t - 0.25 - 0.08 * i) / 0.15, 0, 1));
          cts[i].setAttribute("opacity", clamp((t - 0.4 - 0.08 * i) / 0.15, 0, 1));
        }
        note.setAttribute("opacity", clamp((t - 0.7) / 0.15, 0, 1));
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