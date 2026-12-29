/* anyflow-eccv2026 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/anyflow-eccv2026.js"></script>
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ---------- local scene helpers: card / line / arrow / barF ---------- */
  function card(parent, x, y, w, h, title, accent) {
    var grp = S("g", {}, parent);
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: "rgba(255,255,255,0.03)", stroke: C.line, "stroke-width": 1.5 }, grp);
    if (title) TX(grp, x + 20, y + 32, title, { "font-size": 16, "font-weight": 800, fill: accent || C.ink, "letter-spacing": "0.5" });
    return grp;
  }
  function line(parent, x, y, str, attrs) {
    return TX(parent, x, y, str, attrs || { "font-size": 15 });
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    var grp = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / L, uy = dy / L, px = -uy, py = ux;
    var ax = x2 - ux * 10, ay = y2 - uy * 10;
    S("polygon", {
      points: x2 + "," + y2 + " " + (ax + px * 5) + "," + (ay + py * 5) + " " + (ax - px * 5) + "," + (ay - py * 5),
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function barF(parent, x, y, w, label, value, max, color, unit) {
    var grp = S("g", {}, parent);
    if (label) TX(grp, x, y - 8, label, { "font-size": 14 });
    S("rect", { x: x, y: y, width: w, height: 20, rx: 6, fill: "rgba(255,255,255,0.05)", stroke: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: 20, rx: 6, fill: color }, grp);
    var vt = TX(grp, x + w + 12, y + 15, "", { "font-size": 15, "font-weight": 700, fill: color });
    function __set(t) {
      var v = value * clamp(t, 0, 1);
      fill.setAttribute("width", Math.max(0, w * v / max));
      if (unit === "%") vt.textContent = Math.round(v) + "%";
      else if (unit === "") vt.textContent = "";
      else if (unit) vt.textContent = v.toFixed(1) + unit;
      else vt.textContent = v.toFixed(2);
    }
    return { g: grp, __set: __set, tx: vt };
  }
  function mkbar(parent, x, y, w, value, color, max) {
    var m = max || 100;
    S("rect", { x: x, y: y, width: w, height: 11, rx: 4, fill: "rgba(255,255,255,0.05)", stroke: C.line, "stroke-width": 0.75 }, parent);
    var fill = S("rect", { x: x, y: y, width: 0, height: 11, rx: 4, fill: color }, parent);
    var vt = TX(parent, x + w + 10, y + 10, "", { "font-size": 13, "font-weight": 700, fill: color });
    return {
      __set: function (t) {
        var v = value * clamp(t, 0, 1);
        fill.setAttribute("width", Math.max(0, w * v / m));
        vt.textContent = v.toFixed(2);
      }
    };
  }  function fade(t, d, sp) { return clamp((t - d) * (sp || 4), 0, 1); }

  /* ---- step 1: the degradation problem ---- */
  step("Consistency distillation collapses quality when test-time steps grow: 1.3B falls 82.96 → 79.80 from 4 to 32 NFEs. AnyFlow instead climbs 83.48 → 83.96.",
    "AnyFlow — VBench overall ablation (Table 2), 1.3B model",
    function (g) {
      var o = [];
      var x0 = 130, x1 = 880, y0 = 430, y1 = 150;
      var ax = S("g", {}, g); o.push(ax);
      S("line", { x1: x0, y1: y0, x2: x1, y2: y0, stroke: C.line, "stroke-width": 2 }, ax);
      S("line", { x1: x0, y1: y0, x2: x0, y2: y1, stroke: C.line, "stroke-width": 2 }, ax);
      function xs(n) { return x0 + 50 + (n - 4) / (32 - 4) * (x1 - x0 - 100); }
      function ys(v) { return y0 - (v - 78) / (85 - 78) * (y0 - y1); }
      [8, 16, 32].forEach(function (n) {
        S("line", { x1: xs(n), y1: y0, x2: xs(n), y2: y0 + 6, stroke: C.dim }, ax);
        line(ax, xs(n) - 10, y0 + 26, String(n), { "font-size": 13, fill: C.dim });
      });
      line(ax, x0 + 44, y0 + 26, "4", { "font-size": 13, fill: C.dim });
      line(ax, 545, y0 + 26, "NFEs (test-time sampling steps)", { "font-size": 13, fill: C.dim });
      line(ax, x0 - 34, y0 + 5, "78", { "font-size": 13, fill: C.dim });
      var lg = S("g", {}, g); o.push(lg);
      var lg1 = S("g", {}, lg);
      S("line", { x1: 330, y1: 160, x2: 366, y2: 160, stroke: C.red, "stroke-width": 3 }, lg1);
      line(lg1, 376, 165, "Consistency BS (1.3B)", { "font-size": 14, fill: C.ink });
      var lg2 = S("g", {}, lg);
      S("line", { x1: 330, y1: 192, x2: 366, y2: 192, stroke: C.teal, "stroke-width": 3 }, lg2);
      line(lg2, 376, 197, "AnyFlow · flow-map BS", { "font-size": 14, fill: C.ink });
      var pRed = S("polyline", { points: xs(4) + "," + ys(82.96) + " " + xs(32) + "," + ys(79.80), fill: "none", stroke: C.red, "stroke-width": 3.5 }, g); o.push(pRed);
      var pTeal = S("polyline", { points: xs(4) + "," + ys(83.48) + " " + xs(32) + "," + ys(83.96), fill: "none", stroke: C.teal, "stroke-width": 3.5 }, g); o.push(pTeal);
      var dRed = S("g", {}, g); o.push(dRed);
      S("circle", { cx: xs(4), cy: ys(82.96), r: 6, fill: C.red }, dRed);
      S("circle", { cx: xs(32), cy: ys(79.80), r: 6, fill: C.red }, dRed);
      line(dRed, xs(4) + 12, ys(82.96) + 22, "82.96", { "font-size": 15, fill: C.red, "font-weight": 700 });
      line(dRed, xs(32) + 12, ys(79.80) + 5, "79.80", { "font-size": 15, fill: C.red, "font-weight": 700 });
      var dTeal = S("g", {}, g); o.push(dTeal);
      S("circle", { cx: xs(4), cy: ys(83.48), r: 6, fill: C.teal }, dTeal);
      S("circle", { cx: xs(32), cy: ys(83.96), r: 6, fill: C.teal }, dTeal);
      line(dTeal, xs(4) - 60, ys(83.48) - 12, "83.48", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      line(dTeal, xs(32) + 12, ys(83.96) - 10, "83.96", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      var dl = S("g", {}, g); o.push(dl);
      line(dl, 130, 470, "One learned map breaks the step–quality link: more steps keep helping instead of compounding test-time error.", { "font-size": 15, fill: C.sub });
      var up = function (t) {
        for (var i = 0; i < o.length; i++) o[i].setAttribute("opacity", fade(t, i * 0.09));
        var w = ease((t - 0.3) / 0.6);
        pRed.setAttribute("points", xs(4) + "," + ys(82.96) + " " + lerp(xs(4), xs(32), w) + "," + lerp(ys(82.96), ys(79.80), w));
        pTeal.setAttribute("points", xs(4) + "," + ys(83.48) + " " + lerp(xs(4), xs(32), w) + "," + lerp(ys(83.48), ys(83.96), w));
      };
      return { update: up };
    });

  /* ---- step 2: flow map formulation ---- */
  step("The fix in one line: learn a FLOW MAP f(z_t, t, r) ≈ z_r — a jump from any time t to any time r, not just one fixed hop to the clean sample.",
    "Boundary condition f(z_t, t, t) = z_t makes the map well defined",
    function (g) {
      var o = [];
      var c1 = card(g, 60, 125, 400, 200, "CONSISTENCY · ONE JUMP", C.red); o.push(c1);
      arrow(c1, 90, 215, 420, 215, C.red);
      line(c1, 80, 253, "z_t", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      line(c1, 370, 253, "x (clean)", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      line(c1, 105, 190, "g(z_t, t) — one fixed hop", { "font-size": 14, fill: C.sub });
      line(c1, 90, 285, "More test-time steps ⇒ states drift off the", { "font-size": 14, fill: C.sub });
      line(c1, 90, 307, "training distribution → quality degrades.", { "font-size": 14, fill: C.dim });
      var c2 = card(g, 500, 125, 400, 200, "ANYFLOW · FLOW MAP", C.teal); o.push(c2);
      arrow(c2, 530, 215, 860, 215, C.teal);
      arrow(c2, 640, 250, 860, 250, C.teal);
      arrow(c2, 530, 285, 730, 285, C.teal);
      line(c2, 840, 208, "z_r", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      line(c2, 840, 243, "z_r", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      line(c2, 742, 278, "z_r", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      line(c2, 530, 185, "f(z_t, t, r) ≈ z_r   for every t ≥ r", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var c3 = card(g, 60, 355, 840, 120, "BOUNDARY CONDITION", C.orange); o.push(c3);
      line(c3, 90, 425, "f(z_t, t, t) = z_t", { "font-size": 24, fill: C.ink, "font-weight": 800 });
      line(c3, 90, 455, "At r = t the map is the identity — a straight anchor that keeps any-step jumps consistent with each other.", { "font-size": 14, fill: C.sub });
      var up = function (t) { for (var i = 0; i < o.length; i++) o[i].setAttribute("opacity", fade(t, i * 0.09)); };
      return { update: up };
    });

  /* ---- step 3: MeanFlow training ---- */
  step("Training has no simulator to roll: the MeanFlow identity turns the map's PDE into a regression target u_tgt = v − (t−r)·du/dt, with du/dt from one finite difference.",
    "Velocity from the frozen teacher · two extra NFE evaluations per step",
    function (g) {
      var o = [];
      var c1 = card(g, 60, 120, 400, 175, "1 · BUILD THE STATE", C.blue); o.push(c1);
      line(c1, 90, 190, "x ~ data,  ε ~ N(0, I)", { "font-size": 15, fill: C.ink });
      line(c1, 90, 220, "z = (1 − t)·x + t·ε", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      line(c1, 90, 248, "t, r sampled with t ≥ r · Beta(2, 1.5)", { "font-size": 13, fill: C.sub });
      line(c1, 90, 268, "weights favor mid-range; 50% at t = r", { "font-size": 13, fill: C.sub });
      line(c1, 90, 288, "v = teacher velocity at z", { "font-size": 13, fill: C.sub });
      var c2 = card(g, 500, 120, 400, 175, "2 · GUIDANCE-FUSED u", C.purple); o.push(c2);
      line(c2, 530, 190, "u = (1/g)·[ u_c − (1−g)·sg(u_∅) ]", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      line(c2, 530, 218, "u_c: conditional · u_∅: unconditional", { "font-size": 13, fill: C.sub });
      line(c2, 530, 238, "sg(·) = stop-gradient · g = guidance scale", { "font-size": 13, fill: C.sub });
      line(c2, 530, 266, "Student learns WITH the distilled guidance", { "font-size": 13, fill: C.sub });
      line(c2, 530, 286, "baked into the velocity it matches.", { "font-size": 13, fill: C.sub });
      var c3 = card(g, 60, 320, 400, 155, "3 · FINITE-DIFFERENCE du/dt", C.orange); o.push(c3);
      line(c3, 90, 388, "z± = z ± ε·v   (tiny perturbations)", { "font-size": 14, fill: C.ink });
      line(c3, 90, 418, "du/dt ≈ [ u(z₊,t,r) − u(z₋,t,r) ] / 2ε", { "font-size": 14, fill: C.ink });
      line(c3, 90, 448, "Central difference — exact and FSDP-safe,", { "font-size": 13, fill: C.sub });
      line(c3, 90, 466, "unlike backprop-through-time.", { "font-size": 13, fill: C.sub });
      var c4 = card(g, 500, 320, 400, 155, "4 · REGRESS THE TARGET", C.teal); o.push(c4);
      line(c4, 530, 388, "u_tgt = v − (t − r) · du/dt", { "font-size": 17, fill: C.ink, "font-weight": 800 });
      line(c4, 530, 418, "Loss: ‖u_θ(z, t, r) − u_tgt‖² (+ boundary", { "font-size": 13, fill: C.sub });
      line(c4, 530, 438, "term at t = r). No ODE solver in training.", { "font-size": 13, fill: C.sub });
      var ag = S("g", {}, g); o.push(ag);
      arrow(ag, 460, 200, 500, 200, C.dim);
      arrow(ag, 700, 295, 700, 320, C.dim);
      arrow(ag, 500, 390, 460, 390, C.dim);
      arrow(ag, 260, 320, 260, 295, C.dim);
      var up = function (t) { for (var i = 0; i < o.length; i++) o[i].setAttribute("opacity", fade(t, i * 0.09)); };
      return { update: up };
    });

  /* ---- step 4: two-stage pipeline ---- */
  step("Two stages on Wan2.1: first any-step training on synthetic videos, then on-policy distillation — the student is trained on states ITS OWN rollouts visit.",
    "LoRA rank 256 · teacher = Wan2.1-T2V-14B",
    function (g) {
      var o = [];
      var c1 = card(g, 60, 120, 400, 310, "STAGE 1 · ANY-STEP TRAINING", C.teal); o.push(c1);
      line(c1, 90, 190, "256K synthetic prompt–video pairs", { "font-size": 15, fill: C.ink });
      line(c1, 90, 213, "generated by Wan2.1-T2V-14B", { "font-size": 13, fill: C.sub });
      line(c1, 90, 248, "≤ 81 frames @ 480 × 832", { "font-size": 15, fill: C.ink });
      line(c1, 90, 283, "MeanFlow regression (previous scene)", { "font-size": 15, fill: C.ink });
      line(c1, 90, 306, "+ interpolated time conditioning", { "font-size": 13, fill: C.sub });
      line(c1, 90, 341, "6,000 iters (1.3B) / 4,000 (14B)", { "font-size": 15, fill: C.ink });
      line(c1, 90, 364, "AdamW, lr 5e-5, batch 32 / 16", { "font-size": 13, fill: C.sub });
      line(c1, 90, 399, "Gives the model its any-step ability", { "font-size": 13, fill: C.dim });
      var c2 = card(g, 500, 120, 400, 310, "STAGE 2 · ON-POLICY DISTILL", C.orange); o.push(c2);
      line(c2, 530, 190, "Distribution-matching distillation (DMD)", { "font-size": 15, fill: C.ink });
      line(c2, 530, 213, "student vs teacher score on self-states", { "font-size": 13, fill: C.sub });
      line(c2, 530, 248, "+ Flow-map backward simulation", { "font-size": 15, fill: C.ink });
      line(c2, 530, 271, "rollouts match the real test-time budget", { "font-size": 13, fill: C.sub });
      line(c2, 530, 306, "800 iters, lr 2e-6", { "font-size": 15, fill: C.ink });
      line(c2, 530, 341, "Consistency baselines train on re-noised", { "font-size": 13, fill: C.sub });
      line(c2, 530, 361, "states, never their own (exposure bias).", { "font-size": 13, fill: C.sub });
      line(c2, 530, 381, "On-policy training closes that gap.", { "font-size": 13, fill: C.dim });
      var ag = S("g", {}, g); o.push(ag);
      arrow(ag, 460, 275, 500, 275, C.teal);
      line(ag, 462, 258, "init", { "font-size": 13, fill: C.dim });
      var up = function (t) { for (var i = 0; i < o.length; i++) o[i].setAttribute("opacity", fade(t, i * 0.09)); };
      return { update: up };
    });

  /* ---- step 5: backward simulation shortcut ---- */
  step("Rolling the budget out is the expensive part. Consistency BS re-noises at every hop; AnyFlow jumps t → r in ONE gradient hop between frozen teacher spans.",
    "16-step rollout: 93.8 → 53.1 s/iter (−43.4%), causal Wan 14B (Table 5)",
    function (g) {
      var o = [];
      var c1 = card(g, 60, 110, 840, 145, "CONSISTENCY BACKWARD SIMULATION · re-noise every hop", C.red); o.push(c1);
      var n = 8;
      for (var i = 0; i < n; i++) {
        var x = 100 + i * 95;
        S("circle", { cx: x, cy: 190, r: 7, fill: C.grey }, c1);
        if (i < n - 1) arrow(c1, x + 10, 190, x + 83, 190, C.red);
      }
      line(c1, 100, 232, "each hop = student NFE + re-noising + teacher NFE  →  93.8 s/iter at 16 steps", { "font-size": 13, fill: C.sub });
      var c2 = card(g, 60, 280, 840, 195, "FLOW-MAP BACKWARD SIMULATION · one gradient hop", C.teal); o.push(c2);
      arrow(c2, 110, 370, 290, 370, C.grey);
      line(c2, 140, 400, "teacher T → t", { "font-size": 13, fill: C.sub });
      line(c2, 140, 420, "no gradient", { "font-size": 12, fill: C.dim });
      arrow(c2, 300, 370, 540, 370, C.teal);
      line(c2, 340, 400, "student t → r", { "font-size": 13, fill: C.teal });
      line(c2, 340, 420, "WITH gradient", { "font-size": 12, fill: C.teal });
      arrow(c2, 550, 370, 730, 370, C.grey);
      line(c2, 580, 400, "teacher r → 0", { "font-size": 13, fill: C.sub });
      line(c2, 580, 420, "no gradient", { "font-size": 12, fill: C.dim });
      S("circle", { cx: 110, cy: 370, r: 7, fill: C.grey }, c2);
      S("circle", { cx: 300, cy: 370, r: 7, fill: C.teal }, c2);
      S("circle", { cx: 540, cy: 370, r: 7, fill: C.teal }, c2);
      S("circle", { cx: 730, cy: 370, r: 7, fill: C.grey }, c2);
      line(c2, 760, 400, "N randomized", { "font-size": 12, fill: C.sub });
      line(c2, 760, 418, "per rollout", { "font-size": 12, fill: C.sub });
      line(c2, 110, 452, "Gradient touches only the middle span: cost drops 43–47% at 16 steps, and the rollout matches", { "font-size": 13, fill: C.sub });
      line(c2, 110, 470, "the test-time sampler exactly — the student is distilled on the states it will actually visit.", { "font-size": 13, fill: C.dim });
      var up = function (t) { for (var i = 0; i < o.length; i++) o[i].setAttribute("opacity", fade(t, i * 0.09)); };
      return { update: up };
    });

  /* ---- step 6: headline ---- */
  step("Headline (Table 3–4): AnyFlow-FAR-14B hits 84.05 VBench at 4 NFEs — beating every distilled baseline — and still gains to 84.41 at 32.",
    "On-policy flow-map distillation: few-step speed, multi-step quality",
    function (g) {
      var o = [];
      var rows = [
        ["rCM-1.3B @ 4", 82.51, C.grey],
        ["Self-Forcing-1.3B @ 4", 83.39, C.grey],
        ["Krea-Realtime-14B @ 4", 83.25, C.grey],
        ["AnyFlow-FAR-14B @ 4", 84.05, C.teal],
        ["AnyFlow-FAR-14B @ 32", 84.41, C.teal]
      ];
      var bx = 380, bw = 380, by = 125, bars = [];
      rows.forEach(function (r, i) {
        var y = by + i * 54;
        line(g, 60, y + 16, r[0], { "font-size": 14, fill: r[2] === C.teal ? C.ink : C.sub });
        var b = barF(g, bx, y, bw, "", r[1] - 78, 6.6, r[2], "");
        o.push(b.g);
        bars.push(b);
        o.push(TX(g, bx + 10, y + 15, r[1].toFixed(2), { "font-size": 14, "font-weight": 800, fill: r[2] === C.teal ? "#0e1217" : C.ink }));
      });
      o.push(line(g, 60, by + 5 * 54 + 2, "Bars start at VBench 78 · all rows from Table 3 (VBench overall)", { "font-size": 12, fill: C.dim }));
      var c = card(g, 60, 415, 840, 75, "IMAGE-TO-VIDEO · Table 4", C.orange); o.push(c);
      line(c, 90, 468, "AnyFlow @ 4 NFE: 87.87  ≥  teacher Wan @ 50×2 steps: 87.71 — the student beats its teacher at ~25× fewer NFEs.", { "font-size": 14, fill: C.ink });
      var up = function (t) {
        for (var i = 0; i < o.length; i++) o[i].setAttribute("opacity", fade(t, i * 0.06));
        var w = ease(t);
        for (var j = 0; j < bars.length; j++) bars[j].__set(w);
      };
      return { update: up };
    });
  /* ============ mount ============ */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "AnyFlow: Any-Step Video Diffusion", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "On-Policy Flow Map Distillation for video", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    /* controls */
    var st = document.createElement("style");
    st.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(st);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.textContent = label; b.title = title; b.className = cls;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    bar.appendChild(indTx);

    /* state */
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qs = new URLSearchParams(location.search);
    var qStep = parseInt(qs.get("step"), 10);
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isNaN(qStep) && qStep >= 1) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (reduced) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.footer;
      capTx.textContent = sc.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      bPlay.title = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };

    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      el._pwaDestroy = null;
    };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();