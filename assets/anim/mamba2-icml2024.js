/* mamba2-icml2024 — animated explainer for "Transformers are SSMs" (Mamba-2 / SSD).
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/sparse-rcnn-cvpr2021.js.
 * Usage: <script src="assets/anim/mamba2-icml2024.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the recurrence: a sequential scan ============ */
  step("Step 1 — an SSM layer is a recurrence: state h flows token by token.",
    "h_t needs h_{t-1}: the sequential scan cannot batch across time — the GPU waits at every step",
    function (g) {
      var i, a = [];
      var xs = [110, 270, 430, 590], hv = ["1.0", "1.5", "2.2", "3.2"], av = ["0.9", "0.5", "0.8", "1.0"];
      TX(g, 60, 140, "input tokens", { "font-size": 14, fill: C.dim });
      var tokBoxes = [], hCells = [];
      for (i = 0; i < 4; i++) {
        tokBoxes.push(S("rect", { x: xs[i] - 48, y: 152, width: 96, height: 44, rx: 8, fill: "rgba(90,167,240,0.08)", stroke: C.grey, "stroke-width": 1.5 }, g));
        TX(g, xs[i], 180, "x" + (i + 1) + " = 1", { "font-size": 15, fill: C.blue, "text-anchor": "middle" });
        /* arrow x_t -> h_t */
        a.push(S("path", { d: "M" + xs[i] + " 198 L" + xs[i] + " 246", stroke: C.dim, "stroke-width": 1.5, "marker-end": "none" }, g));
        hCells.push(S("circle", { cx: xs[i], cy: 282, r: 30, fill: "rgba(45,212,167,0.08)", stroke: C.teal, "stroke-width": 1.5 }, g));
        a.push(TX(g, xs[i], 278, "h", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 }));
        var ht = TX(g, xs[i], 298, hv[i], { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        a.push(ht);
        /* decay arrow h_{t-1} -> h_t */
        if (i > 0) {
          a.push(S("path", { d: "M" + (xs[i - 1] + 32) + " 282 L" + (xs[i] - 34) + " 282", stroke: C.orange, "stroke-width": 2 }, g));
          a.push(TX(g, (xs[i - 1] + xs[i]) / 2, 270, "×a=" + av[i], { "font-size": 13, fill: C.orange, "text-anchor": "middle" }));
        }
        /* readout */
        a.push(S("path", { d: "M" + xs[i] + " 314 L" + xs[i] + " 348", stroke: C.dim, "stroke-width": 1.5 }, g));
        a.push(TX(g, xs[i], 370, "y" + (i + 1) + " = " + hv[i], { "font-size": 14, fill: C.sub, "text-anchor": "middle" }));
      }
      TX(g, 655, 152, "the layer in two lines", { "font-size": 14, fill: C.dim });
      a.push(TX(g, 655, 182, "h_t = a_t·h_{t-1} + B_t·x_t", { "font-size": 17, "font-weight": 700, fill: C.teal }));
      a.push(TX(g, 655, 210, "y_t = C_tᵀ·h_t", { "font-size": 17, "font-weight": 700, fill: C.blue }));
      a.push(TX(g, 655, 248, "Mamba-2 twist: a_t is a scalar in [0,1],", { "font-size": 14, fill: C.sub }));
      a.push(TX(g, 655, 270, "input-dependent — not a whole matrix.", { "font-size": 14, fill: C.sub }));
      a.push(TX(g, 655, 306, "B_t = C_t = 1 here, so the state just", { "font-size": 14, fill: C.dim }));
      a.push(TX(g, 655, 328, "accumulates a decayed sum of inputs.", { "font-size": 14, fill: C.dim }));
      var pulse = S("circle", { cx: xs[0], cy: 282, r: 36, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      var cnt = makeCounters(g, [
        { x: 220, c: C.orange, label: "steps that must run in order" },
        { x: 640, c: C.red, label: "parallel work inside one step" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.015) / 0.12, 0, 1));
          var ph = clamp(t * 4, 0, 3.999);
          var on = Math.floor(ph);
          pulse.setAttribute("cx", xs[on]);
          pulse.setAttribute("r", 34 + 4 * Math.sin(ph * Math.PI));
          pulse.setAttribute("opacity", t < 0.9 ? 0.9 : 0);
          for (i = 0; i < 4; i++) {
            tokBoxes[i].setAttribute("stroke", i === on ? C.orange : C.grey);
            hCells[i].setAttribute("opacity", i <= on ? 1 : 0.25);
          }
          cnt.set([t > 0.5 ? "T = 4" : "", t > 0.5 ? "none" : ""]);
        }
      };
    });

  /* ============ scene 2 — unroll: the scan is one semiseparable matrix ============ */
  step("Step 2 — unroll the recurrence: the whole scan equals one masked matmul.",
    "Theorem 3.5: every SSM is multiplication by a semiseparable matrix — decayed causal mask, lower triangle only",
    function (g) {
      var i, j, a = [], cells = [];
      var x0 = 90, y0 = 150, cs = 34, T = 6;
      var dec = [0.9, 0.75, 0.6, 0.5, 0.4];
      TX(g, x0 - 26, y0 + 96, "x", { "font-size": 16, fill: C.blue, "font-weight": 700 });
      TX(g, x0 + T * cs + 14, y0 - 12, "L", { "font-size": 16, fill: C.orange, "font-weight": 700 });
      for (i = 0; i < T; i++) {
        for (j = 0; j < T; j++) {
          var lower = j <= i;
          var decay = 1;
          for (var k = j + 1; k <= i; k++) decay *= dec[k - 1] || 0.4;
          var cell = S("rect", {
            x: x0 + j * cs + 2, y: y0 + i * cs + 2, width: cs - 4, height: cs - 4, rx: 4,
            fill: lower ? "rgba(245,166,35," + (0.12 + 0.55 * decay).toFixed(2) + ")" : "rgba(61,73,86,0.15)",
            stroke: lower ? C.orange : C.line, "stroke-width": 0.75,
            opacity: lower ? 0 : 1
          }, g);
          if (lower) cells.push({ n: cell, d: i + j });
        }
      }
      a.push(S("path", { d: "M" + x0 + " " + (y0 + T * cs) + " L" + (x0 + T * cs) + " " + y0, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "5 4" }, g));
      TX(g, x0 + T * cs - 150, y0 + 40, "future masked out", { "font-size": 13, fill: C.red });
      TX(g, 400, 152, "the same computation, rewritten", { "font-size": 14, fill: C.dim });
      a.push(TX(g, 400, 184, "y_i = Σ_{j≤i} L_ij·x_j", { "font-size": 19, "font-weight": 800, fill: C.teal }));
      a.push(TX(g, 400, 214, "one row = one running balance", { "font-size": 14, fill: C.sub }));
      a.push(TX(g, 400, 236, "all rows at once = one matmul", { "font-size": 14, fill: C.sub }));
      a.push(TX(g, 400, 272, "L_ij = a_{j+1}·…·a_i  (semiseparable)", { "font-size": 15, fill: C.orange }));
      a.push(TX(g, 400, 306, "brighter = more recent contribution;", { "font-size": 14, fill: C.dim }));
      a.push(TX(g, 400, 328, "old tokens decay geometrically", { "font-size": 14, fill: C.dim }));
      var cnt = makeCounters(g, [
        { x: 220, c: C.orange, label: "cells kept (lower triangle)" },
        { x: 640, c: C.teal, label: "FLOPs of the unrolled scan (Thm 3.7)" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.15, 0, 1));
          for (i = 0; i < cells.length; i++) {
            cells[i].n.setAttribute("opacity", clamp((t * 1.6 - cells[i].d * 0.07) / 0.2, 0, 1));
          }
          cnt.set([t > 0.6 ? "T(T+1)/2" : "", t > 0.6 ? "O(TN)" : ""]);
        }
      };
    });

  /* ============ scene 3 — the duality: attention with a decayed causal mask ============ */
  step("Step 3 — read the same matrix as attention: Y = (L ∘ QKᵀ)V.",
    "Theorem 5.2: an SSM can express exactly the semiseparable masks — that is why 'transformers are SSMs'",
    function (g) {
      var i, a = [];
      /* left: two model boxes */
      S("rect", { x: 60, y: 150, width: 250, height: 86, rx: 10, fill: "rgba(45,212,167,0.06)", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 80, 182, "SSM view", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(g, 80, 208, "scan h_t = a_t h_{t-1} + B_t x_t", { "font-size": 14, fill: C.sub });
      S("rect", { x: 60, y: 266, width: 250, height: 86, rx: 10, fill: "rgba(90,167,240,0.06)", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 80, 298, "attention view", { "font-size": 16, "font-weight": 700, fill: C.blue });
      TX(g, 80, 324, "softmax-free: Y = (L ∘ QKᵀ)V", { "font-size": 14, fill: C.sub });
      /* center: shared matrix */
      var x0 = 420, y0 = 170, cs = 30, T = 5;
      for (i = 0; i < T * T; i++) {
        var r = Math.floor(i / T), c = i % T;
        a.push(S("rect", {
          x: x0 + c * cs + 2, y: y0 + r * cs + 2, width: cs - 4, height: cs - 4, rx: 4,
          fill: c <= r ? "rgba(192,132,252," + (0.15 + 0.1 * (r - c)).toFixed(2) + ")" : "rgba(61,73,86,0.12)",
          stroke: c <= r ? C.purple : C.line, "stroke-width": 0.75
        }, g));
      }
      TX(g, x0 + 34, y0 - 14, "L ∘ QKᵀ  — one object", { "font-size": 15, fill: C.purple, "font-weight": 700 });
      a.push(S("path", { d: "M312 193 L412 205", stroke: C.teal, "stroke-width": 2 }, g));
      a.push(S("path", { d: "M312 309 L412 245", stroke: C.blue, "stroke-width": 2 }, g));
      a.push(TX(g, 600, 182, "≠ every mask fits", { "font-size": 14, fill: C.red }));
      a.push(TX(g, 600, 206, "sliding windows and other", { "font-size": 13, fill: C.dim }));
      a.push(TX(g, 600, 226, "non-semiseparable masks stay", { "font-size": 13, fill: C.dim }));
      a.push(TX(g, 600, 246, "with attention — the price of", { "font-size": 13, fill: C.dim }));
      a.push(TX(g, 600, 266, "SSD's fast kernels (Thm 5.2)", { "font-size": 13, fill: C.dim }));
      a.push(TX(g, 600, 306, "RetNet, linear attention, Mamba:", { "font-size": 13, fill: C.sub }));
      a.push(TX(g, 600, 326, "same family, different L and kernel", { "font-size": 13, fill: C.sub }));
      var cnt = makeCounters(g, [
        { x: 220, c: C.purple, label: "shared object behind both views" },
        { x: 640, c: C.red, label: "masks an SSM cannot express" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.15, 0, 1));
          cnt.set([t > 0.6 ? "one matrix" : "", t > 0.6 ? "some" : ""]);
        }
      };
    });
  /* ============ scene 4 — the SSD kernel: three matmuls, no scan ============ */
  step("Step 4 — state space duality (SSD): scalar a_t buys a tensor-core kernel.",
    "Theorem 6.1: O(TN²) to train, O(TN) to infer — three batched contractions, no sequential scan",
    function (g) {
      var i, a = [];
      var blocks = [
        { x: 70, t: "G = C·Bᵀ", s: "TN × TN blockwise", c: C.blue },
        { x: 360, t: "M = L ∘ G", s: "apply the decay mask", c: C.orange },
        { x: 650, t: "Y = M·X", s: "one matmul per head", c: C.teal }
      ];
      for (i = 0; i < 3; i++) {
        var b = blocks[i];
        var bx = S("rect", { x: b.x, y: 160, width: 240, height: 110, rx: 10, fill: "rgba(90,167,240,0.05)", stroke: b.c, "stroke-width": 2 }, g);
        a.push(bx);
        a.push(TX(g, b.x + 120, 205, b.t, { "font-size": 21, "font-weight": 800, fill: b.c, "text-anchor": "middle" }));
        a.push(TX(g, b.x + 120, 238, b.s, { "font-size": 14, fill: C.sub, "text-anchor": "middle" }));
        if (i < 2) a.push(S("path", { d: "M" + (b.x + 244) + " 215 L" + (b.x + 288) + " 215", stroke: C.dim, "stroke-width": 2 }, g));
      }
      TX(g, 70, 130, "the whole layer, on the GPU's favorite hardware", { "font-size": 15, fill: C.dim });
      a.push(TX(g, 70, 316, "head dim P = N (e.g. 64):", { "font-size": 16, "font-weight": 700, fill: C.ink }));
      a.push(TX(g, 70, 344, "one batched contraction set per head — the same shapes as attention.", { "font-size": 14, fill: C.sub }));
      a.push(TX(g, 70, 372, "Mamba-1's fused scan was hand-written; SSD reuses matmul hardware.", { "font-size": 14, fill: C.sub }));
      var cnt = makeCounters(g, [
        { x: 160, c: C.teal, label: "contractions per layer" },
        { x: 480, c: C.orange, label: "state dim N = head dim P" },
        { x: 800, c: C.red, label: "sequential ops in kernel" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.03) / 0.15, 0, 1));
          cnt.set([t > 0.7 ? "3" : "", t > 0.7 ? "P = N = 64" : "", t > 0.7 ? "0" : ""]);
        }
      };
    });

  /* ============ scene 5 — headline results ============ */
  step("Step 5 — results: at 2.7B, Mamba-2 matches the Transformer and trains faster.",
    "Chinchilla-style 300B-token sweep (125M–1.3B): Mamba-2 Pareto-dominates; hybrid beats both (Table 3)",
    function (g) {
      var i, a = [];
      var rows = [
        { n: "Transformer++", v: 6.13, z: "60.2", c: C.grey },
        { n: "Mamba-2", v: 6.09, z: "60.2", c: C.teal },
        { n: "Mamba-2 hybrid (6 att. layers)", v: 5.95, z: "61.0", c: C.purple }
      ];
      TX(g, 70, 138, "2.7B / 64 layers — lower perplexity is better (Table 3)", { "font-size": 15, fill: C.dim });
      var maxv = 6.2, x0 = 330, wmax = 290;
      for (i = 0; i < 3; i++) {
        var r = rows[i], y = 160 + i * 52;
        a.push(TX(g, 70, y + 22, r.n, { "font-size": 15, fill: C.ink }));
        a.push(S("rect", { x: x0, y: y + 4, width: wmax, height: 26, rx: 5, fill: "rgba(61,73,86,0.15)" }, g));
        var bw = wmax * (r.v - 5.8) / (maxv - 5.8);
        a.push(S("rect", { x: x0, y: y + 4, width: 0, height: 26, rx: 5, fill: r.c, "fill-opacity": 0.75, "data-w": bw }, g));
        a.push(TX(g, x0 + wmax + 16, y + 22, r.v.toFixed(2) + " ppl  ·  " + r.z + " zero-shot", { "font-size": 14, fill: C.ink, "font-weight": 700 }));
      }
      TX(g, 70, 330, "MQAR recall: at N = 16 pairs Mamba-1 collapses,", { "font-size": 15, fill: C.sub });
      a.push(TX(g, 70, 352, "Mamba-2 stays accurate — scalar state + hybrid fixes it.", { "font-size": 15, fill: C.sub }));
      var bars = [];
      var rects = g.querySelectorAll("rect[data-w]");
      var cnt = makeCounters(g, [
        { x: 200, c: C.purple, label: "hybrid zero-shot avg (best)" },
        { x: 480, c: C.teal, label: "Mamba-2 ppl @2.7B" },
        { x: 780, c: C.orange, label: "training speed vs Mamba-1 scan" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.03) / 0.15, 0, 1));
          for (i = 0; i < rects.length; i++) {
            rects[i].setAttribute("width", (parseFloat(rects[i].getAttribute("data-w")) * ease(clamp(t * 1.4 - i * 0.12, 0, 1))).toFixed(1));
          }
          cnt.set([t > 0.6 ? "61.0" : "", t > 0.6 ? "6.09" : "", t > 0.6 ? "2–8×" : ""]);
        }
      };
    });

  /* ================= mount / player ================= */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;overflow:hidden;font-family:system-ui,-apple-system,'Segoe UI',sans-serif";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Mamba-2: Transformers are SSMs", { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "State Space Duality — one recurrence, two views, one fast kernel (Dao & Gu, ICML 2024)", { "font-size": 17, fill: C.sub });

    var scenes = [];
    for (var i = 0; i < STEPS.length; i++) {
      var st = STEPS[i];
      var g = S("g", {}, svg);
      TX(g, 40, 106, st.caption, { "font-size": 19, "font-weight": 700, fill: C.teal });
      S("path", { d: "M40 496 L920 496", stroke: C.line, "stroke-width": 1 }, g);
      var fTx = TX(g, 40, 522, st.footer, { "font-size": 16, fill: C.dim });
      scenes.push({ g: g, footer: fTx, api: st.build(g) });
    }

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;padding:10px 14px;border-top:1px solid #232c37";
    function btn(label, color) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:#161d26;border:1px solid " + color + ";color:#eef3f8;border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer";
      ctl.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "#3b82f6");
    var bPlay = btn("Pause", "#2dd4bf");
    var bNext = btn("Next ▶", "#3b82f6");
    var capTx = document.createElement("span");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da";
    var indTx = document.createElement("span");
    indTx.style.cssText = "font-size:13px;color:#66737f;font-variant-numeric:tabular-nums;white-space:nowrap";
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    root.appendChild(ctl);
    el.appendChild(root);

    var idx = 0, t = 0, playing = true, last = 0, raf = 0;
    var q = new URLSearchParams(location.search);
    var qStep = parseInt(q.get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    bPlay.textContent = playing ? "Pause" : "Play";

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.style.display = i === idx ? "" : "none";
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      capTx.textContent = sc.footer;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
    }
    function tick(now) {
      if (!last) last = now;
      var dt = now - last; last = now;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
        render();
      }
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    bPrev.onclick = function () { t = 1; render(); };
    bNext.onclick = function () { t = 1; render(); };
    bPlay.onclick = function () {
      playing = !playing;
      bPlay.textContent = playing ? "Pause" : "Play";
      last = 0;
    };
    el._pwaDestroy = function () { cancelAnimationFrame(raf); root.remove(); };
    render();
  }

  window.PaperAnim = { mount: mount };
})();
