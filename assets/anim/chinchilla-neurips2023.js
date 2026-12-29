(function () {
  "use strict";
  var C = { bg:"#0e1217", panel:"#16202b", ink:"#eef3f8", sub:"#9aa8b6", dim:"#66737f", line:"#27313d", teal:"#2dd4a7", red:"#f4587a", orange:"#f5a623", blue:"#5aa7f0", purple:"#c084fc", grey:"#3d4956" };
  var DUR = 2600, HOLD = 500;
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(g, x, y, str, size, fill, anchor, weight) {
    var t = S("text", { x: x, y: y, "font-size": size, fill: fill, "text-anchor": anchor || "middle", "font-family": "Inter,system-ui,sans-serif", "font-weight": weight || "normal" }, g);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  // Scene 1: the data wall
  step("The data wall: MT-NLG-scale models want trillions of tokens, but unique high-quality web text is finite.", "Compute keeps growing faster than the text supply.", function (g) {
    TX(g, 480, 140, "Fresh text is finite - compute is not", 22, C.ink, "middle", "600");
    var bars = [
      { label: "GPT-3 (175B)", tokens: "300B", h: 60, col: C.blue },
      { label: "Chinchilla (70B)", tokens: "1.4T", h: 110, col: C.teal },
      { label: "MT-NLG (530B)", tokens: "11T needed", h: 200, col: C.red }
    ];
    var baseY = 400, bx = 200, els = [];
    bars.forEach(function (b, i) {
      var x = bx + i * 220;
      var rect = S("rect", { x: x, y: baseY, width: 120, height: 0, rx: 6, fill: b.col, opacity: 0.9 }, g);
      var lab = TX(g, x + 60, baseY + 26, b.label, 14, C.sub);
      var val = TX(g, x + 60, baseY + 48, b.tokens, 16, b.col, "middle", "600");
      var note = TX(g, x + 60, baseY + 74, "", 12, C.dim);
      els.push({ rect: rect, val: val, note: note, h: b.h, b: b });
    });
    var wall = S("line", { x1: 140, y1: 200, x2: 140, y2: 400, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
    var wallTx = TX(g, 140, 186, "unique text supply", 13, C.orange);
    return {
      update: function (t) {
        els.forEach(function (e, i) {
          var p = ease(seg(t, 0.05 + i * 0.18, 0.35 + i * 0.18));
          e.rect.setAttribute("height", e.h * p);
          e.rect.setAttribute("y", 400 - e.h * p);
        });
        var wp = ease(seg(t, 0.7, 0.9));
        wallTx.setAttribute("opacity", wp);
        els[2].note.textContent = "> 30 TB of text";
        els[2].note.setAttribute("opacity", wp);
      }
    };
  });

  // Scene 2: two scaling laws
  step("The classic law assumes fresh tokens. Under repetition, the best plan shrinks the model and reads more epochs.", "IsoFLOP contours: with limited data the optimum moves left and up.", function (g) {
    TX(g, 480, 132, "Training log tokens vs parameters (schematic)", 20, C.ink, "middle", "600");
    var ax = S("line", { x1: 140, y1: 420, x2: 860, y2: 420, stroke: C.line, "stroke-width": 1.5 }, g);
    var ay = S("line", { x1: 140, y1: 420, x2: 140, y2: 160, stroke: C.line, "stroke-width": 1.5 }, g);
    TX(g, 500, 448, "parameters  N  →", 14, C.sub);
    TX(g, 118, 290, "tokens D →", 14, C.sub, "middle");
    // isoFLOP ridge: D ~ 1/N hyperbola
    var ridge = "";
    for (var i = 0; i <= 40; i++) {
      var n = 0.12 + 0.75 * i / 40;
      var y = 420 - 240 * (0.55 / n) * 0.9;
      y = clamp(y, 165, 415);
      ridge += (i ? " L" : "M") + (150 + 640 * n) + " " + y;
    }
    var ridgeEl = S("path", { d: ridge, fill: "none", stroke: C.grey, "stroke-width": 2, "stroke-dasharray": "5 4" }, g);
    // optimum markers
    var optFresh = S("circle", { cx: 620, cy: 262, r: 0, fill: C.teal }, g);
    var optFreshTx = TX(g, 620, 240, "fresh-data optimum (bigger model)", 14, C.teal);
    var optDC = S("circle", { cx: 430, cy: 330, r: 0, fill: C.orange }, g);
    var optDCTx = TX(g, 430, 358, "data-constrained optimum (smaller, more epochs)", 14, C.orange);
    var arrow = S("path", { d: "M600 280 L460 318", stroke: C.sub, "stroke-width": 2, fill: "none", "marker-end": "url(#arr)" }, g);
    return {
      update: function (t) {
        var p1 = ease(seg(t, 0.1, 0.4));
        optFresh.setAttribute("r", 9 * p1);
        optFreshTx.setAttribute("opacity", p1);
        var p2 = ease(seg(t, 0.45, 0.75));
        optDC.setAttribute("r", 9 * p2);
        optDCTx.setAttribute("opacity", p2);
        arrow.setAttribute("opacity", ease(seg(t, 0.65, 0.9)));
      }
    };
  });

  // Scene 3: effective-token decay
  step("Each extra epoch counts for less: effective tokens saturate, with a half-life of about 15 epochs (toy values, U = 178B).", "D' = U + U·15·(1 − e^(−R/15)) — fitted across 400+ models.", function (g) {
    TX(g, 480, 132, "Effective tokens vs epochs (178B token-views budget, toy)", 19, C.ink, "middle", "600");
    var ax = S("line", { x1: 150, y1: 420, x2: 880, y2: 420, stroke: C.line, "stroke-width": 1.5 }, g);
    var ay = S("line", { x1: 150, y1: 420, x2: 150, y2: 170, stroke: C.line, "stroke-width": 1.5 }, g);
    TX(g, 515, 448, "epochs of repetition →", 14, C.sub);
    TX(g, 128, 300, "effective tokens →", 14, C.sub, "middle");
    // curve: total views 178 fixed, U = 178/(R+1)
    var path = "";
    for (var i = 0; i <= 60; i++) {
      var R = 60 * i / 60 * 1.0; // 0..60 epochs
      if (R === 0) R = 0.001;
      var U = 178 / (1 + R);
      var Dp = U + U * 15 * (1 - Math.exp(-R / 15));
      var x = 150 + 730 * (R / 60);
      var y = 420 - 230 * (Dp / 180);
      path += (i ? " L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
    }
    var curve = S("path", { d: path, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
    var pts = [[0, "178.0"], [1, "175.1"], [3, "165.5"], [9, "138.3"], [43.5, "60.7"]];
    var dots = pts.map(function (pt) {
      var U = 178 / (1 + pt[0]);
      var Dp = U + U * 15 * (1 - Math.exp(-pt[0] / 15));
      var x = 150 + 730 * (pt[0] / 60);
      var y = 420 - 230 * (Dp / 180);
      var dot = S("circle", { cx: x, cy: y, r: 0, fill: C.orange }, g);
      var tx = null;
      if (pt[0] !== 1) {
        var ly = (pt[0] === 0) ? y + 24 : y - 12;
        var lx = (pt[0] === 0) ? x + 42 : x;
        tx = TX(g, lx, ly, Dp.toFixed(1) + "B", 13, C.ink);
      }
      return { dot: dot, tx: tx, R: pt[0] };
    });
    var hl = S("line", { x1: 150 + 730 * (15 / 60), y1: 175, x2: 150 + 730 * (15 / 60), y2: 420, stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, g);
    var hlTx = TX(g, 150 + 730 * (15 / 60) + 40, 190, "R* ≈ 15: past this, repetition is nearly wasted", 13, C.red);
    var len = 900;
    curve.setAttribute("stroke-dasharray", len);
    curve.setAttribute("stroke-dashoffset", len);
    return {
      update: function (t) {
        curve.setAttribute("stroke-dashoffset", len * (1 - ease(seg(t, 0.05, 0.55))));
        dots.forEach(function (dd) {
          var p = ease(seg(t, 0.15 + dd.R / 60 * 0.4, 0.3 + dd.R / 60 * 0.4));
          dd.dot.setAttribute("r", 5 * p);
          if (dd.tx) dd.tx.setAttribute("opacity", p);
        });
        var hp = ease(seg(t, 0.8, 0.95));
        hl.setAttribute("opacity", hp);
        hlTx.setAttribute("opacity", hp);
      }
    };
  });

  // Scene 4: Table 8 downstream bars
  step("Downstream tasks tell the same story: scores hold up to ~5 epochs, then fall off a cliff at 44.", "Table 8 — 8.7B model, 178B total tokens seen, average of 17 tasks.", function (g) {
    TX(g, 480, 132, "Average downstream score vs epochs (178B token-views)", 19, C.ink, "middle", "600");
    var rows = [["1", "26.2"], ["2", "26.3"], ["3", "24.3"], ["4", "26.8"], ["5", "26.1"], ["7", "23.5"], ["14", "22.4"], ["44", "18.3"]];
    var baseY = 400, x0 = 190, bw = 60, gap = 26;
    var bars = rows.map(function (r, i) {
      var x = x0 + i * (bw + gap);
      var h = (parseFloat(r[1]) - 10) / 20 * 220;
      var rect = S("rect", { x: x, y: baseY, width: bw, height: 0, rx: 4, fill: i >= 5 ? C.red : C.teal, opacity: 0.9 }, g);
      var val = TX(g, x + bw / 2, baseY - 10, r[1], 13, C.ink, "middle", "600");
      var ep = TX(g, x + bw / 2, baseY + 22, r[0] + " ep", 12, C.sub);
      return { rect: rect, val: val, ep: ep, h: h, i: i };
    });
    var ax = S("line", { x1: 160, y1: baseY, x2: 890, y2: baseY, stroke: C.line, "stroke-width": 1.5 }, g);
    return {
      update: function (t) {
        bars.forEach(function (b) {
          var p = ease(seg(t, 0.05 + b.i * 0.07, 0.3 + b.i * 0.07));
          b.rect.setAttribute("height", b.h * p);
          b.rect.setAttribute("y", baseY - b.h * p);
          b.val.setAttribute("opacity", p);
          b.val.setAttribute("y", baseY - b.h * p - 8);
          b.ep.setAttribute("opacity", p);
        });
      }
    };
  });

  // Scene 5: the smaller model wins
  step("At the same 9.3e21 FLOPs with 25B unique tokens, a 6.3B model read 9.7 times beats the 8.7B one.", "27% fewer parameters — and mixing in code nearly doubles effective tokens.", function (g) {
    TX(g, 300, 140, "Same FLOPs (9.3e21), same 25B unique tokens", 18, C.ink, "middle", "600");
    var cards = [
      { x: 150, name: "8.7B model", epochs: "1 epoch", score: "23.5", col: C.grey },
      { x: 430, name: "6.3B model", epochs: "9.7 epochs", score: "25.9", col: C.teal }
    ];
    var els = cards.map(function (c) {
      var panel = S("rect", { x: c.x, y: 170, width: 240, height: 150, rx: 10, fill: C.panel, stroke: c.col, "stroke-width": 2 }, g);
      var n1 = TX(g, c.x + 120, 205, c.name, 18, c.col, "middle", "700");
      var n2 = TX(g, c.x + 120, 232, c.epochs, 14, C.sub);
      var sc = TX(g, c.x + 120, 290, c.score, 34, C.ink, "middle", "700");
      var n3 = TX(g, c.x + 120, 305, "", 11, C.dim);
      return { panel: panel, n1: n1, n2: n2, sc: sc, n3: n3 };
    });
    var plus = TX(g, 410, 250, "vs", 15, C.dim);
    var code = S("rect", { x: 700, y: 170, width: 190, height: 150, rx: 10, fill: C.panel, stroke: C.purple, "stroke-width": 2 }, g);
    var codeT1 = TX(g, 795, 205, "Code mixing", 16, C.purple, "middle", "700");
    var codeT2 = TX(g, 795, 240, "C4 + Python (The Stack)", 12, C.sub);
    var codeT3 = TX(g, 795, 285, "2×", 32, C.ink, "middle", "700");
    var codeT4 = TX(g, 795, 305, "effective tokens", 12, C.dim);
    return {
      update: function (t) {
        var p1 = ease(seg(t, 0.05, 0.3)), p2 = ease(seg(t, 0.3, 0.55)), p3 = ease(seg(t, 0.6, 0.85));
        els[0].panel.setAttribute("opacity", p1); els[0].n1.setAttribute("opacity", p1); els[0].n2.setAttribute("opacity", p1); els[0].sc.setAttribute("opacity", p1);
        plus.setAttribute("opacity", p1);
        els[1].panel.setAttribute("opacity", p2); els[1].n1.setAttribute("opacity", p2); els[1].n2.setAttribute("opacity", p2); els[1].sc.setAttribute("opacity", p2);
        els[1].n3.textContent = "better loss AND downstream";
        els[1].n3.setAttribute("opacity", p2);
        code.setAttribute("opacity", p3); codeT1.setAttribute("opacity", p3); codeT2.setAttribute("opacity", p3); codeT3.setAttribute("opacity", p3); codeT4.setAttribute("opacity", p3);
      }
    };
  });

  // Scene 6: headline
  step("When data runs out: train smaller, repeat up to ~16 times, and mix in code. Galactica 120B was oversized.", "The data-constrained law: shrink parameters, spend the savings on epochs.", function (g) {
    TX(g, 480, 170, "The prescription", 26, C.ink, "middle", "700");
    var lines = [
      { y: 230, tx: "1. Shrink the model below the fresh-data optimum", col: C.teal },
      { y: 275, tx: "2. Repeat the corpus up to ~16 epochs — then stop", col: C.orange },
      { y: 320, tx: "3. Mix code in: ~2× effective tokens for free", col: C.purple }
    ];
    var els = lines.map(function (l) {
      return { el: TX(g, 480, l.y, l.tx, 19, l.col), y: l.y };
    });
    var foot = TX(g, 480, 390, "Retrospective: Galactica (120B) should have been smaller;", 15, C.sub);
    var foot2 = TX(g, 480, 415, "MT-NLG (530B) would have needed 11T tokens (> 30 TB).", 15, C.sub);
    return {
      update: function (t) {
        els.forEach(function (e, i) {
          var p = ease(seg(t, 0.08 + i * 0.18, 0.28 + i * 0.18));
          e.el.setAttribute("opacity", p);
        });
        var pf = ease(seg(t, 0.7, 0.9));
        foot.setAttribute("opacity", pf);
        foot2.setAttribute("opacity", pf);
      }
    };
  });

  // ---- mount ----
  function mount(el) {
    el.innerHTML = "";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "background:" + C.bg + ";border-radius:12px" }, el);
    var defs = S("defs", {}, svg);
    var marker = S("marker", { id: "arr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.sub }, marker);
    var titleTx = TX(svg, 480, 50, "Scaling Data-Constrained Language Models", 24, C.ink, "middle", "700");
    var subTx = TX(svg, 480, 78, "Muennighoff et al., NeurIPS 2023", 14, C.sub);
    var capTx = TX(svg, 480, 496, "", 15, C.ink);
    var footTx = TX(svg, 480, 522, "", 13, C.dim);
    var sceneG = null, ctrl = null;
    var cur = 0, t0 = 0, raf = 0, upd = null, paused = false;
    var params = new URLSearchParams(location.search);
    var wantStep = parseInt(params.get("step") || "0", 10);
    var staticMode = params.get("t") === "1" || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (wantStep >= 1 && wantStep <= STEPS.length) cur = wantStep - 1;

    function showScene(i) {
      if (sceneG) sceneG.remove();
      sceneG = S("g", {}, svg);
      var st = STEPS[i];
      capTx.textContent = st.caption;
      footTx.textContent = st.footer;
      upd = st.build(sceneG);
      if (staticMode) { upd.update(1); } else { t0 = performance.now(); upd.update(0); }
    }
    function tick(now) {
      if (upd) {
        var t = (now - t0) / DUR;
        upd.update(clamp(t, 0, 1));
        if (t >= 1 + HOLD / DUR) { cur = (cur + 1) % STEPS.length; showScene(cur); }
      }
      raf = requestAnimationFrame(tick);
    }
    function buildCtl() {
      ctrl = document.createElement("div");
      ctrl.className = "pwa-ctl";
      STEPS.forEach(function (s, i) {
        var b = document.createElement("button");
        b.textContent = String(i + 1);
        b.onclick = function () { cur = i; showScene(cur); paintBtns(); };
        ctrl.appendChild(b);
      });
      el.appendChild(ctrl);
      paintBtns();
    }
    function paintBtns() {
      if (!ctrl) return;
      Array.prototype.forEach.call(ctrl.children, function (b, i) {
        b.style.opacity = i === cur ? "1" : "0.45";
      });
    }
    showScene(cur);
    if (!staticMode) { buildCtl(); raf = requestAnimationFrame(tick); }
    el._pwaDestroy = function () { cancelAnimationFrame(raf); };
  }
  window.PaperAnim = { mount: mount };
})();