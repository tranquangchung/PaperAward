(function () {
  "use strict";
  var S = function (tag, attrs, parent) {
    var n = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };
  var TX = function (parent, x, y, str, attrs) {
    var a = { x: x, y: y };
    for (var k in attrs) a[k] = attrs[k];
    a.fill = (attrs && attrs.fill) || "#eef3f8";
    a["font-size"] = (attrs && attrs["font-size"]) || 15;
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  };
  var clamp = function (v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; };
  var ease = function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc" };
  var STEPS = [];
  var step = function (caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  };

  // ---- Scene 1: the CUDA gap ----
  step(
    "Training data is full of PyTorch — and almost no CUDA.",
    "Problem: LLMs write code, but fast GPU kernels are rare in corpora.",
    function (svg) {
      var c1 = makeCounters(svg, [{ v: 0.073, f: function (x) { return x.toFixed(3) + "%"; } }]);
      c1.set(0);
      TX(svg, 480, 160, "CUDA is just 0.073% of The Stack v1.2", {
        "text-anchor": "middle", "font-size": 24, "font-weight": 800 });
      // bars: corpus share
      var y0 = 210, w = 700, x0 = 130;
      TX(svg, x0, y0 + 14, "Python / PyTorch code", { "font-size": 15, fill: C.sub });
      var b1 = S("rect", { x: x0, y: y0 + 24, height: 22, rx: 4, fill: C.blue }, svg);
      TX(svg, x0, y0 + 76, "CUDA kernels", { "font-size": 15, fill: C.sub });
      var b2 = S("rect", { x: x0, y: y0 + 86, height: 22, rx: 4, fill: C.red }, svg);
      TX(svg, x0, y0 + 132, "So when a model writes a kernel, it is improvising —", { "font-size": 16, fill: C.ink });
      TX(svg, x0, y0 + 156, "KernelBench asks: can it still make it correct AND fast?", { "font-size": 16, fill: C.ink });
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.4, 0, 1));
          b1.setAttribute("width", Math.max(2, w * e));
          b2.setAttribute("width", Math.max(1.5, w * 0.00073 * e + 1.5));
          c1.set(e * 0.073);
        }
      };
    }
  );

  // ---- Scene 2: three levels ----
  step(
    "250 workloads, three difficulty levels.",
    "Method: each task is a PyTorch class the model must re-implement fast.",
    function (svg) {
      var c2 = makeCounters(svg, [{ v: 250, f: function (x) { return Math.round(x) + ""; } }]);
      c2.set(0);
      TX(svg, 480, 150, "250 tasks — each one a PyTorch module class", {
        "text-anchor": "middle", "font-size": 22, "font-weight": 800 });
      var cards = [
        { x: 60,  t: "Level 1", n: 100, d: ["single operators", "conv, matmul, losses,", "activations, layer norms"], col: C.teal },
        { x: 370, t: "Level 2", n: 100, d: ["fused sequences", "conv + ReLU + bias,", "multi-op fusion chains"], col: C.blue },
        { x: 680, t: "Level 3", n: 50,  d: ["full models", "AlexNet, MiniGPT —", "everything, end to end"], col: C.purple }
      ];
      var rects = [];
      cards.forEach(function (cd, i) {
        var g = S("g", {}, svg);
        S("rect", { x: cd.x, y: 190, width: 220, height: 180, rx: 12, fill: "#141b23", stroke: cd.col, "stroke-width": 1.5 }, g);
        TX(g, cd.x + 110, 224, cd.t, { "text-anchor": "middle", "font-size": 18, "font-weight": 700, fill: cd.col });
        TX(g, cd.x + 110, 268, String(cd.n), { "text-anchor": "middle", "font-size": 36, "font-weight": 800 });
        cd.d.forEach(function (ln, j) {
          TX(g, cd.x + 110, 300 + j * 20, ln, { "text-anchor": "middle", "font-size": 13, fill: C.sub });
        });
        rects.push(g);
      });
      return {
        update: function (t) {
          c2.set(ease(clamp(t * 1.5, 0, 1)) * 250);
          rects.forEach(function (g, i) {
            var p = ease(clamp(t * 2 - i * 0.25, 0, 1));
            g.setAttribute("opacity", p);
          });
        }
      };
    }
  );

  // ---- Scene 3: one-shot pipeline ----
  step(
    "One shot: one example in, a new kernel class out.",
    "Method: same interface, random inputs checked against PyTorch, timed on an L40S.",
    function (svg) {
      TX(svg, 480, 150, "The one-shot kernel-generation loop", {
        "text-anchor": "middle", "font-size": 22, "font-weight": 800 });
      var boxes = [
        { x: 55,  t: "Prompt", s: ["1 in-context example", "+ the task class"], col: C.blue },
        { x: 285, t: "LLM", s: ["greedy decoding,", "writes ModelNew"], col: C.teal },
        { x: 515, t: "Check", s: ["random inputs vs", "PyTorch Model"], col: C.orange },
        { x: 745, t: "Time", s: ["wall-clock on", "NVIDIA L40S"], col: C.purple }
      ];
      var gs = boxes.map(function (b) {
        var g = S("g", {}, svg);
        S("rect", { x: b.x, y: 200, width: 160, height: 110, rx: 10, fill: "#141b23", stroke: b.col, "stroke-width": 1.5 }, g);
        TX(g, b.x + 80, 230, b.t, { "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: b.col });
        b.s.forEach(function (ln, j) {
          TX(g, b.x + 80, 260 + j * 20, ln, { "text-anchor": "middle", "font-size": 13, fill: C.sub });
        });
        return g;
      });
      var arrows = [];
      [220, 450, 680].forEach(function (x) {
        var g = S("g", {}, svg);
        S("line", { x1: x, y1: 255, x2: x + 58, y2: 255, stroke: C.line, "stroke-width": 2 }, g);
        S("polygon", { points: (x + 58) + ",250 " + (x + 66) + ",255 " + (x + 58) + ",260", fill: C.line }, g);
        arrows.push(g);
      });
      TX(svg, 480, 355, "Correct output is necessary — but a fast kernel must also beat eager PyTorch.", {
        "text-anchor": "middle", "font-size": 16, fill: C.ink });
      return {
        update: function (t) {
          gs.forEach(function (g, i) { g.setAttribute("opacity", ease(clamp(t * 2.2 - i * 0.18, 0, 1))); });
          arrows.forEach(function (g, i) { g.setAttribute("opacity", ease(clamp(t * 2.2 - i * 0.18 - 0.1, 0, 1))); });
        }
      };
    }
  );
  // ---- Scene 4: the fast_p gate ----
  step(
    "Two gates: correct, and faster than the threshold.",
    "Metric: fast_p counts kernels that pass BOTH gates; fast_1 = beaten eager.",
    function (svg) {
      var c4 = makeCounters(svg, [{ v: 0, f: function (x) { return Math.round(x) + " / 4"; } }]);
      c4.set(0);
      TX(svg, 480, 150, "A kernel scores only if it clears both gates", {
        "text-anchor": "middle", "font-size": 22, "font-weight": 800 });
      var rows = [
        { t: "Kernel A", ok: true,  sp: 3.1, gate1: true,  gate2: true },
        { t: "Kernel B", ok: true,  sp: 0.8, gate1: false, gate2: false },
        { t: "Kernel C", ok: false, sp: 2.5, gate1: true,  gate2: false },
        { t: "Kernel D", ok: true,  sp: 1.2, gate1: true,  gate2: true }
      ];
      var gEls = rows.map(function (r, i) {
        var y = 190 + i * 52;
        var g = S("g", {}, svg);
        TX(g, 60, y + 22, r.t, { "font-size": 15, fill: C.sub });
        TX(g, 200, y + 22, r.ok ? "correct ✓" : "wrong ✗",
          { "font-size": 15, fill: r.ok ? C.teal : C.red });
        TX(g, 330, y + 22, r.sp.toFixed(1) + "\u00d7 eager", { "font-size": 15, fill: C.sub });
        var chip = S("rect", { x: 500, y: y + 2, width: 190, height: 28, rx: 14,
          fill: "#141b23", stroke: C.line }, g);
        var chipTx = TX(g, 595, y + 21, "\u2026", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
        TX(g, 740, y + 22, r.gate1 && r.gate2 ? "counts" : "rejected",
          { "font-size": 14, fill: C.dim });
        return { g: g, r: r, chip: chip, chipTx: chipTx };
      });
      TX(svg, 480, 420, "", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var passed = 0;
          gEls.forEach(function (o, i) {
            var p = clamp(t * 2.4 - i * 0.3, 0, 1);
            o.g.setAttribute("opacity", ease(p));
            if (p > 0.6) {
              var pass = o.r.gate1 && o.r.gate2;
              o.chipTx.textContent = pass ? "correct + faster" : (o.r.ok ? "not faster" : "not correct");
              o.chipTx.setAttribute("fill", pass ? C.teal : C.red);
              o.chip.setAttribute("stroke", pass ? C.teal : C.red);
              if (pass) passed++;
            } else {
              o.chipTx.textContent = "\u2026";
            }
          });
          c4.set(Math.round(ease(clamp(t * 1.6 - 0.3, 0, 1)) * passed));
        }
      };
    }
  );

  // ---- Scene 5: one-shot results ----
  step(
    "One-shot fast_1 on Level 2 (fused ops).",
    "Results: reasoning models lead; Llama 3.1 405B scores zero.",
    function (svg) {
      var c5 = makeCounters(svg, [{ v: 36, f: function (x) { return Math.round(x) + "%"; } }]);
      c5.set(0);
      TX(svg, 480, 150, "Level 2, one attempt, correct AND faster than eager", {
        "text-anchor": "middle", "font-size": 20, "font-weight": 800 });
      var data = [
        { t: "R1", v: 36, col: C.teal },
        { t: "o1", v: 24, col: C.blue },
        { t: "Claude 3.5 S", v: 7, col: C.purple },
        { t: "GPT-4o", v: 5, col: C.orange },
        { t: "DeepSeek-V3", v: 4, col: C.sub },
        { t: "Llama 3.1 405B", v: 0, col: C.red }
      ];
      var x0 = 200, maxW = 560, rowH = 42, y0 = 190;
      var bars = data.map(function (d, i) {
        var y = y0 + i * rowH;
        var g = S("g", {}, svg);
        TX(g, 185, y + 15, d.t, { "text-anchor": "end", "font-size": 14, fill: C.sub });
        var r = S("rect", { x: x0, y: y, height: 20, rx: 4, fill: d.col }, g);
        var vt = TX(g, x0 + 8, y + 15, "", { "font-size": 14, "font-weight": 700, fill: C.ink });
        return { d: d, r: r, vt: vt, g: g };
      });
      return {
        update: function (t) {
          var top = 0;
          bars.forEach(function (o, i) {
            var p = ease(clamp(t * 1.8 - i * 0.1, 0, 1));
            var w = maxW * (o.d.v / 40) * p;
            o.r.setAttribute("width", Math.max(0.5, w));
            o.vt.textContent = o.d.v + "%";
            o.vt.setAttribute("x", x0 + Math.max(0.5, w) + 8);
            o.vt.setAttribute("opacity", p);
            if (i === 0 && p > 0.95) top = o.d.v;
          });
          c5.set(top);
        }
      };
    }
  );

  // ---- Scene 6: headline — refinement doubles R1 ----
  step(
    "Feedback changes everything: R1 Level 2 goes 36% \u2192 72%.",
    "Headline: with errors + timings fed back over 10 calls, R1 doubles its fused-op wins.",
    function (svg) {
      var c6 = makeCounters(svg, [{ v: 0, f: function (x) { return "+" + Math.round(x) + " pts"; } }]);
      c6.set(0);
      TX(svg, 480, 150, "Refinement with compiler errors, correctness and profiler timings", {
        "text-anchor": "middle", "font-size": 20, "font-weight": 800 });
      var x0 = 270, maxW = 470, rowH = 56, y0 = 200;
      var rows = [
        { t: "one-shot R1", v: 36, col: C.dim },
        { t: "R1 + refinement (10 calls)", v: 72, col: C.teal }
      ];
      var bars = rows.map(function (d, i) {
        var y = y0 + i * rowH;
        var g = S("g", {}, svg);
        TX(g, 255, y + 16, d.t, { "text-anchor": "end", "font-size": 14, fill: C.sub });
        var r = S("rect", { x: x0, y: y, height: 26, rx: 5, fill: d.col }, g);
        var vt = TX(g, x0 + 8, y + 18, "", { "font-size": 16, "font-weight": 800, fill: C.ink });
        return { d: d, r: r, vt: vt };
      });
      TX(svg, 480, 340, "Feedback = compiler errors + correctness + PyTorch-profiler timings", {
        "text-anchor": "middle", "font-size": 15, fill: C.sub });
      TX(svg, 480, 366, "Level 3 stays hard for everyone (R1: 2% one-shot, 18% refined).", {
        "text-anchor": "middle", "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          bars.forEach(function (o, i) {
            var p = ease(clamp(t * 1.7 - i * 0.35, 0, 1));
            var w = maxW * (o.d.v / 80) * p;
            o.r.setAttribute("width", Math.max(0.5, w));
            o.vt.textContent = Math.round(o.d.v * p) + "%";
            o.vt.setAttribute("x", x0 + Math.max(0.5, w) + 8);
          });
          c6.set(ease(clamp(t * 1.4 - 0.4, 0, 1)) * 36);
        }
      };
    }
  );

  function makeCounters(parent, defs) {
    var n = defs.length;
    var slotW = 900 / n;
    var parts = defs.map(function (d, i) {
      var cx = 30 + slotW * (i + 0.5);
      var vTx = TX(parent, cx, 442, "0", {
        "text-anchor": "middle", "font-size": 40, "font-weight": 800, fill: C.teal });
      return { d: d, vTx: vTx };
    });
    return {
      set: function (v) {
        parts.forEach(function (p) { p.vTx.textContent = p.d.f(v); });
      }
    };
  }

  var DUR = 2600, HOLD = 500;
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.setAttribute("style",
      "background:#0e1217;border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;");
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
    TX(svg, 40, 54, "KernelBench: can LLMs write efficient GPU kernels?", {
      "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "250 PyTorch tasks \u2014 generate, check, and time the kernels", {
      "font-size": 15, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.sub });
    var capTx = TX(svg, 480, 490, "", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
    var ctl = document.createElement("div");
    ctl.setAttribute("style", "display:flex;gap:8px;margin-top:10px;align-items:center;");
    root.appendChild(ctl);
    var btnStyle = "min-height:44px;border:none;border-radius:8px;font-weight:700;cursor:pointer;";
    var btnPrev = document.createElement("button");
    btnPrev.className = "pwa-nav";
    btnPrev.setAttribute("style", btnStyle + "background:#3b82f6;color:#0e1217;padding:0 16px;");
    btnPrev.textContent = "\u2190 Prev";
    var btnPlay = document.createElement("button");
    btnPlay.className = "pwa-play";
    btnPlay.setAttribute("style", btnStyle + "background:#2dd4bf;color:#0e1217;padding:0 18px;");
    btnPlay.textContent = "Pause";
    var btnNext = document.createElement("button");
    btnNext.className = "pwa-nav";
    btnNext.setAttribute("style", btnStyle + "background:#3b82f6;color:#0e1217;padding:0 16px;");
    btnNext.textContent = "Next \u2192";
    var indTx = document.createElement("span");
    indTx.className = "pwa-ind";
    indTx.setAttribute("style", "margin-left:auto;color:#9aa8b6;font-size:14px;");
    ctl.appendChild(btnPrev); ctl.appendChild(btnPlay); ctl.appendChild(btnNext); ctl.appendChild(indTx);

    var upd = [];
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      upd.push(api && api.update);
      return { st: st, g: g };
    });

    var idx = 0, t = 0, playing = true, raf = 0, last = 0;
    var q = new URLSearchParams(location.search);
    var sStep = parseInt(q.get("step"), 10);
    if (sStep >= 1 && sStep <= scenes.length) { idx = sStep - 1; t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) playing = false;

    function show() {
      scenes.forEach(function (sc, i) { sc.g.setAttribute("display", i === idx ? "" : "none"); });
      footerTx.textContent = scenes[idx].st.footer;
      capTx.textContent = scenes[idx].st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      btnPlay.textContent = playing ? "Pause" : "Play";
      if (upd[idx]) upd[idx](clamp(t, 0, 1));
    }
    function tick(ts) {
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; show(); }
      }
      if (upd[idx]) upd[idx](clamp(t, 0, 1));
      raf = requestAnimationFrame(tick);
    }
    btnPrev.addEventListener("click", function () {
      idx = (idx - 1 + scenes.length) % scenes.length; t = 0; show();
    });
    btnNext.addEventListener("click", function () {
      idx = (idx + 1) % scenes.length; t = 0; show();
    });
    btnPlay.addEventListener("click", function () {
      playing = !playing; last = 0; show();
    });
    show();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
  }
  window.PaperAnim = window.PaperAnim || {};
  window.PaperAnim.mount = mount;
})();
