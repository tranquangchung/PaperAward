/* Mamba (COLM 2024) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/mamba-colm2024.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  /* ---------- tiny DOM/SVG helpers ---------- */
  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: C.sub, "font-size": 16 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var n = S("text", a, parent);
    n.textContent = str;
    return n;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }
  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, g);
  }
  function box(g, x, y, w, h, str, color, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: color || C.line, "stroke-width": 1.8 }, g);
    TX(g, x + w / 2, y + h / 2 + 5, str, { "font-size": fs || 14, fill: color || C.ink, "text-anchor": "middle" });
    return r;
  }
  function polyline(g, pts, color, wdt) {
    return S("polyline", { points: pts.join(" "), fill: "none", stroke: color, "stroke-width": wdt || 2.4 }, g);
  }

  /* ---------- scene 1: the cost problem ---------- */
  step("Attention routes information densely and scales quadratically, with a KV cache that grows per token. Old SSMs are linear but time-invariant, so they fail at content-based tasks.",
    "Attention is O(L^2); old SSMs are linear but content-blind",
    function (g) {
      panel(g, 40, 110, 430, 260, "Transformer attention", C.red);
      S("line", { x1: 80, y1: 340, x2: 440, y2: 340, stroke: C.line }, g);
      S("line", { x1: 80, y1: 340, x2: 80, y2: 150, stroke: C.line }, g);
      var qPts = [], lPts = [], i, x;
      for (i = 0; i <= 36; i++) {
        x = 80 + i * 10;
        qPts.push(x + "," + (340 - 180 * Math.pow(i / 36, 2)).toFixed(1));
        lPts.push(x + "," + (340 - 180 * (i / 36)).toFixed(1));
      }
      var qLine = polyline(g, qPts, C.red);
      TX(g, 300, 175, "compute O(L^2)", { "font-size": 15, fill: C.red });
      TX(g, 96, 366, "sequence length L", { "font-size": 13, fill: C.dim });
      TX(g, 96, 165, "KV cache grows", { "font-size": 13, fill: C.dim });
      panel(g, 500, 110, 420, 260, "Structured SSM (S4)", C.orange);
      S("line", { x1: 540, y1: 340, x2: 890, y2: 340, stroke: C.line }, g);
      S("line", { x1: 540, y1: 340, x2: 540, y2: 150, stroke: C.line }, g);
      var lLine = polyline(g, lPts, C.orange);
      TX(g, 760, 175, "linear O(L)", { "font-size": 15, fill: C.orange });
      TX(g, 556, 210, "but fixed kernel:", { "font-size": 14, fill: C.sub });
      TX(g, 556, 232, "cannot select by content", { "font-size": 14, fill: C.sub });
      var bottom = TX(g, 480, 408, "Mamba: input-dependent dynamics + a hardware-aware scan", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 255, c: C.red, label: "attention cost" },
        { x: 705, c: C.orange, label: "old SSM cost" }
      ]);
      return {
        update: function (t) {
          var n = Math.max(2, Math.floor(ease(clamp(t * 1.4, 0, 1)) * 37));
          qLine.setAttribute("points", qPts.slice(0, n).join(" "));
          lLine.setAttribute("points", lPts.slice(0, n).join(" "));
          bottom.setAttribute("opacity", t > 0.55 ? 1 : 0);
          if (t > 0.7) { ctr.hide(1); ctr.set(["O(L^2)", "O(L)"]); } else ctr.hide(0);
        }
      };
    });

  /* ---------- scene 2: selection mechanism ---------- */
  step("Each token rewrites the dynamics: B and C choose what enters and leaves the state; Δ chooses focus (write) versus persistence (ignore). Theorem 1: this is exactly a gated RNN.",
    "Delta, B, C become functions of each token — select or ignore",
    function (g) {
      var toks = [
        ["blue", C.blue, true], ["orange", C.orange, true], ["white", C.dim, false],
        ["white", C.dim, false], ["green", C.teal, true], ["white", C.dim, false]
      ];
      var chips = [], marks = [], i;
      for (i = 0; i < 6; i++) {
        var cx = 60 + i * 145;
        chips.push(box(g, cx, 120, 120, 34, toks[i][0], toks[i][1], 15));
        marks.push(TX(g, cx + 60, 178, toks[i][2] ? "Δ large → write" : "Δ small → ignore",
          { "font-size": 12, fill: toks[i][2] ? C.teal : C.dim, "text-anchor": "middle" }));
      }
      S("rect", { x: 380, y: 250, width: 200, height: 90, rx: 12, fill: C.panel, stroke: C.purple, "stroke-width": 2 }, g);
      TX(g, 480, 288, "state h", { "font-size": 19, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      TX(g, 480, 314, "fixed size, any length", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var arrows = [];
      for (i = 0; i < 6; i++) {
        var cx2 = 60 + i * 145 + 60;
        arrows.push(arrow(g, cx2, 190, lerp(cx2, 480, 0.75), 246, toks[i][2] ? C.teal : C.dim));
      }
      var note = TX(g, 480, 386, "y = C·h reads the state out; no token is ever re-read", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var thr = TX(g, 480, 412, "h_t = (1-g_t)·h_{t-1} + g_t·x_t   with g_t from Δ_t", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var j = 0; j < 6; j++) {
            var on = t > (j + 0.6) / 6.6 ? 1 : 0;
            chips[j].setAttribute("opacity", on);
            marks[j].setAttribute("opacity", on);
            arrows[j].setAttribute("opacity", on * 0.9);
          }
          note.setAttribute("opacity", t > 0.8 ? 1 : 0);
          thr.setAttribute("opacity", t > 0.9 ? 1 : 0);
        }
      };
    });

  /* ---------- scene 3: selective copying ---------- */
  step("On selective copying — random spacing, content must decide what to remember — time-invariant layers collapse while selection solves it: 18.3 to 99.8 accuracy.",
    "Random-spacing copying: selection lifts 18.3 to 99.8 (Table 1)",
    function (g) {
      panel(g, 40, 110, 880, 290, "Selective Copying accuracy (%)", C.ink);
      var data = [
        ["S4 layer", 18.3, C.red], ["Mamba, Hyena", 28.4, C.orange],
        ["S6 selection", 97.0, C.blue], ["Mamba + S6", 99.8, C.teal]
      ];
      var bars = [], labs = [], i;
      for (i = 0; i < 4; i++) {
        bars.push(S("rect", { x: 120 + i * 200, y: 370, width: 110, height: 0, rx: 4, fill: data[i][2] }, g));
        labs.push(TX(g, 175 + i * 200, 360, "", { "font-size": 17, "font-weight": 800, fill: data[i][2], "text-anchor": "middle" }));
        TX(g, 175 + i * 200, 392, data[i][0], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      S("line", { x1: 80, y1: 370, x2: 890, y2: 370, stroke: C.line }, g);
      var ctr = makeCounters(g, [{ x: 480, c: C.teal, label: "Mamba + S6 accuracy" }]);
      return {
        update: function (t) {
          for (var j = 0; j < 4; j++) {
            var h = ease(clamp(t * 1.6 - j * 0.12, 0, 1)) * 220 * (data[j][1] / 100);
            bars[j].setAttribute("height", h.toFixed(1));
            bars[j].setAttribute("y", (370 - h).toFixed(1));
            labs[j].textContent = t > 0.5 + j * 0.1 ? String(data[j][1]) : "";
            labs[j].setAttribute("y", (362 - h).toFixed(1));
          }
          if (t > 0.8) { ctr.hide(1); ctr.set(["99.8%"]); } else ctr.hide(0);
        }
      };
    });

  /* ---------- scene 4: the Mamba block ---------- */
  step("One homogeneous block replaces attention + MLP: expand, causal conv, split into a selective-SSM branch and a gate branch, multiply, project, add residual. Two stacks match a Transformer's 12D².",
    "One block: conv + selective SSM + gate — no attention, no MLP",
    function (g) {
      var b1 = box(g, 50, 150, 150, 50, "in-proj 2E·D", C.blue);
      var b2 = box(g, 240, 150, 170, 50, "conv1d + SiLU", C.blue);
      var b3 = box(g, 450, 105, 180, 46, "Δ, B, C = f(x)", C.teal);
      var b4 = box(g, 670, 105, 180, 46, "selective scan", C.teal);
      var b5 = box(g, 450, 215, 180, 46, "gate SiLU(z)", C.purple);
      var b6 = box(g, 450, 310, 180, 46, "× gate, out-proj", C.purple);
      var b7 = box(g, 670, 310, 180, 46, "+ residual", C.ink);
      arrow(g, 200, 175, 236, 175, C.dim);
      arrow(g, 410, 163, 446, 132, C.dim);
      arrow(g, 410, 187, 446, 234, C.dim);
      arrow(g, 630, 128, 666, 128, C.dim);
      arrow(g, 760, 151, 760, 200, C.dim);
      arrow(g, 754, 202, 588, 304, C.dim);
      arrow(g, 630, 238, 554, 304, C.dim);
      arrow(g, 630, 333, 666, 333, C.dim);
      var yTx = TX(g, 800, 180, "y = C·h", { "font-size": 14, fill: C.teal });
      var note = TX(g, 480, 408, "most parameters live in the projections; the SSM itself is cheap", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var order = [b1, b2, b3, b4, b5, b6, b7];
      return {
        update: function (t) {
          var act = Math.floor(clamp(t, 0, 0.999) * 7);
          for (var i = 0; i < 7; i++) {
            order[i].setAttribute("stroke-width", i === act ? 3.2 : 1.8);
            order[i].setAttribute("opacity", i <= act ? 1 : 0.35);
          }
          yTx.setAttribute("opacity", t > 0.5 ? 1 : 0.3);
          note.setAttribute("opacity", t > 0.8 ? 1 : 0);
        }
      };
    });

  /* ---------- scene 5: hardware-aware scan ---------- */
  step("Selection breaks convolutions, so Mamba fuses discretization and the parallel scan into one GPU kernel: parameters go into SRAM, only outputs touch HBM, states are recomputed in backward.",
    "Fused scan in SRAM: no KV cache, 4-5x inference throughput",
    function (g) {
      panel(g, 40, 110, 430, 280, "GPU memory hierarchy", C.blue);
      box(g, 70, 170, 170, 70, "HBM (slow, big)", C.sub, 15);
      box(g, 280, 170, 160, 70, "SRAM (fast)", C.teal, 15);
      arrow(g, 244, 192, 276, 192, C.teal);
      arrow(g, 276, 218, 244, 218, C.orange);
      TX(g, 155, 268, "load Δ, A, B, C", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      TX(g, 360, 268, "write y only", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
      TX(g, 255, 310, "states never leave SRAM;", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 255, 332, "backward recomputes them", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      panel(g, 500, 110, 420, 280, "Inference tok/s, batch 128", C.ink);
      var bars = [
        S("rect", { x: 580, y: 350, width: 100, height: 0, rx: 4, fill: C.teal }, g),
        S("rect", { x: 760, y: 350, width: 100, height: 0, rx: 4, fill: C.red }, g)
      ];
      var v1 = TX(g, 630, 340, "", { "font-size": 17, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      var v2 = TX(g, 810, 340, "", { "font-size": 17, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      TX(g, 630, 378, "Mamba-1.4B", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 810, 378, "Transformer-1.3B", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 540, y1: 350, x2: 890, y2: 350, stroke: C.line }, g);
      var ctr = makeCounters(g, [{ x: 480, c: C.teal, label: "throughput gain" }]);
      return {
        update: function (t) {
          var h1 = ease(clamp(t * 1.5, 0, 1)) * 190;
          var h2 = ease(clamp(t * 1.5 - 0.2, 0, 1)) * 190 * (364 / 1814);
          bars[0].setAttribute("height", h1.toFixed(1)); bars[0].setAttribute("y", (350 - h1).toFixed(1));
          bars[1].setAttribute("height", h2.toFixed(1)); bars[1].setAttribute("y", (350 - h2).toFixed(1));
          v1.textContent = t > 0.55 ? "1814" : "";
          v2.textContent = t > 0.65 ? "364" : "";
          v1.setAttribute("y", (342 - h1).toFixed(1));
          v2.setAttribute("y", (342 - h2).toFixed(1));
          if (t > 0.8) { ctr.hide(1); ctr.set(["5x"]); } else ctr.hide(0);
        }
      };
    });

  /* ---------- scene 6: headline ---------- */
  step("On the Pile, Mamba scales better than every attention-free baseline and matches a strong Transformer++ recipe; at 300B tokens its 2.8B model beats all 6–7B models on the zero-shot average.",
    "Mamba-2.8B (63.3 avg) beats every 6-7B baseline (Table 3)",
    function (g) {
      panel(g, 40, 110, 560, 290, "Pile perplexity vs model size", C.ink);
      S("line", { x1: 80, y1: 360, x2: 570, y2: 360, stroke: C.line }, g);
      S("line", { x1: 80, y1: 360, x2: 80, y2: 150, stroke: C.line }, g);
      var sizes = ["130M", "370M", "790M", "1.4B", "2.8B"];
      var mPpl = [10.56, 8.28, 7.33, 6.80, 6.22], pPpl = [null, 9.95, 7.82, 7.51, 6.73];
      var mPts = [], pPts = [], i;
      for (i = 0; i < 5; i++) {
        var px = 110 + i * 110;
        mPts.push(px + "," + (360 - (mPpl[i] - 5) * 34).toFixed(1));
        if (pPpl[i]) pPts.push(px + "," + (360 - (pPpl[i] - 5) * 34).toFixed(1));
        TX(g, px, 384, sizes[i], { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      polyline(g, pPts, C.orange, 2);
      var mLine = polyline(g, mPts, C.teal);
      TX(g, 430, 170, "Mamba", { "font-size": 14, fill: C.teal });
      TX(g, 430, 192, "Pythia", { "font-size": 14, fill: C.orange });
      panel(g, 630, 110, 290, 290, "Zero-shot average", C.teal);
      var rows = [["Mamba-2.8B", "63.3", C.teal], ["GPT-J-6B", "63.0", C.sub], ["Pythia-6.9B", "61.7", C.sub]];
      for (i = 0; i < 3; i++) {
        TX(g, 655, 180 + i * 56, rows[i][0], { "font-size": 16, fill: C.sub });
        TX(g, 895, 182 + i * 56, rows[i][1], { "font-size": 22, "font-weight": 800, fill: rows[i][2], "text-anchor": "end" });
      }
      TX(g, 775, 360, "beats all 6-7B baselines", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      var ctr = makeCounters(g, [{ x: 480, c: C.teal, label: "Mamba-2.8B zero-shot average" }]);
      return {
        update: function (t) {
          var n = Math.max(2, Math.floor(ease(clamp(t * 1.4, 0, 1)) * 5));
          mLine.setAttribute("points", mPts.slice(0, n).join(" "));
          if (t > 0.75) { ctr.hide(1); ctr.set(["63.3"]); } else ctr.hide(0);
        }
      };
    });

  /* ---------- mount / playback ---------- */
  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:14px 14px 10px;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:" + C.ink + ";";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;background:" + C.bg + ";border-radius:10px;" }, root);
    TX(svg, 40, 54, "Mamba: linear-time sequence modeling", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Selective state spaces + a hardware-aware scan — no attention, no KV cache", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var stage = S("g", {}, svg);
    var scenes = STEPS.map(function (s) {
      var g = S("g", { display: "none" }, stage);
      var api = s.build(g, svg);
      return { g: g, api: api, caption: s.caption, footer: s.footer };
    });

    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, color) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "min-height:44px;padding:0 16px;border-radius:10px;border:1px solid " + C.line + ";background:" + color + ";color:#08121a;font-weight:700;font-size:15px;cursor:pointer;";
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "#3b82f6");
    var bPlay = btn("Pause", "#2dd4bf");
    var bNext = btn("Next ▶", "#3b82f6");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;font-size:14px;color:" + C.sub + ";line-height:1.35;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:13px;color:" + C.dim + ";white-space:nowrap;";
    bar.appendChild(capTx);
    bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = 0, raf = 0;
    var DUR = 2600, HOLD = 500;
    var q = new URLSearchParams(location.search).get("step");
    if (q) { idx = clamp(parseInt(q, 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      capTx.textContent = scenes[idx].caption;
      footerTx.textContent = scenes[idx].footer;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = 0; };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = 0; };
    bPlay.onclick = function () { playing = !playing; last = 0; };
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.removeChild(root); el._pwaDestroy = null; };
    render();
    raf = requestAnimationFrame(tick);
  }
  window.PaperAnim = { mount: mount };
})();