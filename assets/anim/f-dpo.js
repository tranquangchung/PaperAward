/* DPO — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/f-dpo.js"></script>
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


  /* ============ scene 1 — RLHF pipeline vs the DPO shortcut ============ */
  step("RLHF fits a reward network and then runs RL against it; DPO deletes both middle stages.",
    "the reward model was always algebra in disguise",
    function (g) {
      TX(g, 40, 118, "Two routes from preference pairs to a better policy.", { "font-size": 16 });
      function box(x, y, w, h, l1, col, fill) {
        var gp = S("g", {}, g);
        S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: fill || "#141b22", stroke: col, "stroke-width": 2 }, gp);
        TX(gp, x + w / 2, y + h / 2 + 6, l1, { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
        return gp;
      }
      function arrow(x1, y1, x2, y2, col, dash) {
        var gp = S("g", {}, g);
        S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2, "stroke-dasharray": dash || "none" }, gp);
        var ang = Math.atan2(y2 - y1, x2 - x1);
        var hx = x2 - 10 * Math.cos(ang), hy = y2 - 10 * Math.sin(ang);
        S("polygon", { points: x2 + "," + y2 + " " + (hx - 4 * Math.sin(ang)) + "," + (hy + 4 * Math.cos(ang)) + " " + (hx + 4 * Math.sin(ang)) + "," + (hy - 4 * Math.cos(ang)), fill: col }, gp);
        return gp;
      }
      TX(g, 190, 142, "RLHF pipeline", { "font-size": 15, "font-weight": 800, "text-anchor": "middle", fill: C.red });
      var b1 = box(60, 152, 260, 44, "preference pairs", C.line);
      var b2 = box(60, 216, 260, 44, "reward model r(x, y)", C.grey);
      var b3 = box(60, 280, 260, 44, "PPO reinforcement loop", C.grey);
      var b4 = box(60, 344, 260, 44, "policy π", C.teal);
      arrow(190, 198, 190, 212, C.grey);
      arrow(190, 262, 190, 276, C.grey);
      arrow(190, 326, 190, 340, C.teal);
      TX(g, 760, 142, "DPO", { "font-size": 15, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
      var d1 = box(600, 152, 320, 44, "preference pairs", C.line);
      var d2 = box(600, 300, 320, 56, "policy π — one logistic loss", C.teal);
      arrow(690, 198, 690, 296, C.teal);
      var ghost = S("g", { opacity: 0 }, g);
      S("rect", { x: 700, y: 220, width: 220, height: 44, rx: 10, fill: "none", stroke: C.grey, "stroke-width": 2, "stroke-dasharray": "6 5" }, ghost);
      TX(ghost, 810, 248, "reward model", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.dim });
      var strike = S("line", { x1: 694, y1: 242, x2: 926, y2: 242, stroke: C.red, "stroke-width": 2, opacity: 0 }, g);
      var note = TX(g, 810, 292, "deleted by algebra", { "font-size": 12, "text-anchor": "middle", fill: C.red, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "RLHF stages", c: C.sub, x: 260 },
        { label: "DPO losses", c: C.teal, x: 500 },
        { label: "RL loop iterations", c: C.ink, x: 740 }
      ]);
      cnt.set(["3", "1", "0"]);
      var gates = [[b1, 0.05], [b2, 0.15], [b3, 0.25], [b4, 0.35], [d1, 0.45], [d2, 0.55]];
      return {
        update: function (t) {
          for (var i = 0; i < gates.length; i++) gates[i][0].setAttribute("opacity", ease(clamp((t - gates[i][1]) * 5, 0, 1)).toFixed(2));
          ghost.setAttribute("opacity", ease(clamp((t - 0.68) * 4, 0, 1)).toFixed(2));
          strike.setAttribute("opacity", ease(clamp((t - 0.76) * 4, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.82) * 5, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 2 — the implicit reward inside the log-ratio ============ */
  step("No reward network: the reward is β times how far each log-prob moved from the reference.",
    "r(x, y) = β · log(π / π_ref) — the policy already carries the reward",
    function (g) {
      TX(g, 40, 118, "Score both answers twice — once frozen, once trainable — and the gap is the reward.", { "font-size": 16 });
      function chip(x, y, w, txt, col, fill) {
        var gp = S("g", {}, g);
        S("rect", { x: x, y: y, width: w, height: 40, rx: 10, fill: fill || "#141b22", stroke: col, "stroke-width": 2 }, gp);
        TX(gp, x + w / 2, y + 26, txt, { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
        return gp;
      }
      function harrow(x1, y, x2, col) {
        var gp = S("g", {}, g);
        S("line", { x1: x1, y1: y, x2: x2, y2: y, stroke: col, "stroke-width": 2 }, gp);
        S("polygon", { points: x2 + "," + y + " " + (x2 - 8) + "," + (y - 4) + " " + (x2 - 8) + "," + (y + 4), fill: col }, gp);
        return gp;
      }
      var rows = [
        { y: 160, lab: "y_w = “Mars”", ref: "ref  −3.0", pol: "π  −2.4", ratio: "+0.6", rw: "r = +0.3", col: C.teal },
        { y: 250, lab: "y_l = “a color”", ref: "ref  −3.0", pol: "π  −3.2", ratio: "−0.2", rw: "r = −0.1", col: C.red }
      ];
      var rowGs = rows.map(function (r) {
        var rg = S("g", { opacity: 0 }, g);
        var lab = TX(rg, 60, r.y + 26, r.lab, { "font-size": 14, "font-weight": 700, fill: C.ink });
        var c1 = S("g", {}, rg);
        S("rect", { x: 250, y: r.y, width: 150, height: 40, rx: 10, fill: "#141b22", stroke: C.grey, "stroke-width": 2 }, c1);
        TX(c1, 325, r.y + 26, r.ref, { "font-size": 14, "text-anchor": "middle", fill: C.sub });
        var c2 = S("g", {}, rg);
        S("rect", { x: 430, y: r.y, width: 150, height: 40, rx: 10, fill: "#141b22", stroke: C.line, "stroke-width": 2 }, c2);
        TX(c2, 505, r.y + 26, r.pol, { "font-size": 14, "text-anchor": "middle", fill: C.ink });
        var c3 = S("g", {}, rg);
        S("rect", { x: 620, y: r.y, width: 130, height: 40, rx: 10, fill: "#141b22", stroke: r.col, "stroke-width": 2 }, c3);
        TX(c3, 685, r.y + 26, r.ratio, { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: r.col });
        var c4 = S("g", {}, rg);
        S("rect", { x: 780, y: r.y, width: 140, height: 40, rx: 10, fill: "#141b22", stroke: r.col, "stroke-width": 2 }, c4);
        TX(c4, 850, r.y + 26, r.rw, { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: r.col });
        var a1 = S("g", {}, rg);
        S("line", { x1: 402, y1: r.y + 20, x2: 426, y2: r.y + 20, stroke: C.grey, "stroke-width": 2 }, a1);
        S("polygon", { points: "430," + (r.y + 20) + " 422," + (r.y + 16) + " 422," + (r.y + 24), fill: C.grey }, a1);
        var a2 = S("g", {}, rg);
        S("line", { x1: 582, y1: r.y + 20, x2: 616, y2: r.y + 20, stroke: C.grey, "stroke-width": 2 }, a2);
        S("polygon", { points: "620," + (r.y + 20) + " 612," + (r.y + 16) + " 612," + (r.y + 24), fill: C.grey }, a2);
        return rg;
      });
      TX(g, 620, 148, "log-ratio", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      TX(g, 850, 148, "× β = 0.5", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      var note = TX(g, 480, 360, "reward gap = 0.3 − (−0.1) = 0.4   →   P(y_w ≻ y_l) = σ(0.4) = 0.60", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "log-ratio y_w", c: C.teal, x: 260 },
        { label: "log-ratio y_l", c: C.red, x: 500 },
        { label: "reward gap β·Δ", c: C.ink, x: 740 }
      ]);
      cnt.set(["+0.6", "−0.2", "0.4"]);
      return {
        update: function (t) {
          rowGs[0].setAttribute("opacity", ease(clamp((t - 0.08) * 4, 0, 1)).toFixed(2));
          rowGs[1].setAttribute("opacity", ease(clamp((t - 0.38) * 4, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.66) * 4, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 3 — one step: margin → sigmoid → loss ============ */
  step("One training step: the margin enters a sigmoid, and the loss is how surprised it is.",
    "already-separated pairs sit at the flat part — they contribute little gradient",
    function (g) {
      TX(g, 40, 118, "The whole gradient lives in one number: the margin.", { "font-size": 16 });
      function chip(x, y, w, h, txt, col) {
        var gp = S("g", {}, g);
        S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141b22", stroke: col, "stroke-width": 2 }, gp);
        TX(gp, x + w / 2, y + h / 2 + 6, txt, { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
        return gp;
      }
      var cA = chip(60, 160, 240, 40, "Δ log-ratio = 0.8", C.line);
      var cB = chip(60, 240, 240, 40, "× β = 0.5", C.grey);
      var cC = chip(60, 320, 240, 40, "margin = 0.4", C.teal);
      var ar1 = S("g", { opacity: 0 }, g);
      S("line", { x1: 180, y1: 202, x2: 180, y2: 232, stroke: C.grey, "stroke-width": 2 }, ar1);
      S("polygon", { points: "180,238 176,230 184,230", fill: C.grey }, ar1);
      var ar2 = S("g", { opacity: 0 }, g);
      S("line", { x1: 180, y1: 282, x2: 180, y2: 312, stroke: C.teal, "stroke-width": 2 }, ar2);
      S("polygon", { points: "180,318 176,310 184,310", fill: C.teal }, ar2);
      /* sigmoid plot */
      var SX = function (z) { return 360 + (z + 3) * 50; };
      var SY = function (s) { return 320 - s * 160; };
      S("line", { x1: 360, y1: 320, x2: 660, y2: 320, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: 360, y1: 150, x2: 360, y2: 320, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 360, 340, "−3", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      TX(g, 510, 340, "0", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      TX(g, 660, 340, "3", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      TX(g, 352, 324, "0", { "font-size": 12, "text-anchor": "end", fill: C.dim });
      TX(g, 352, 164, "1", { "font-size": 12, "text-anchor": "end", fill: C.dim });
      TX(g, 510, 366, "z = margin", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      var pts = [];
      [-3, -2, -1, 0, 1, 2, 3].forEach(function (z) {
        var s = 1 / (1 + Math.exp(-z));
        pts.push(SX(z) + "," + SY(s).toFixed(1));
      });
      var curve = S("polyline", { points: pts.join(" "), fill: "none", stroke: C.teal, "stroke-width": 3, "stroke-linecap": "round" }, g);
      var L = curve.getTotalLength();
      curve.setAttribute("stroke-dasharray", L);
      curve.setAttribute("stroke-dashoffset", L);
      var mx = SX(0.4), my = SY(0.599);
      var guides = S("g", { opacity: 0 }, g);
      S("line", { x1: 360, y1: my, x2: mx, y2: my, stroke: C.grey, "stroke-width": 1, "stroke-dasharray": "4 4" }, guides);
      S("line", { x1: mx, y1: my, x2: mx, y2: 320, stroke: C.grey, "stroke-width": 1, "stroke-dasharray": "4 4" }, guides);
      var dot = S("circle", { cx: mx, cy: my, r: 5, fill: C.teal, opacity: 0 }, g);
      var ml = TX(g, mx + 14, my + 26, "σ(0.4) = 0.60", { "font-size": 13, "font-weight": 700, fill: C.teal, opacity: 0 });
      /* right column */
      var card = S("g", { opacity: 0 }, g);
      S("rect", { x: 700, y: 150, width: 220, height: 110, rx: 12, fill: "#141b22", stroke: C.line, "stroke-width": 2 }, card);
      TX(card, 810, 182, "P = σ(margin)", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      TX(card, 810, 216, "= 0.60", { "font-size": 22, "font-weight": 800, "text-anchor": "middle", fill: C.ink });
      TX(card, 810, 244, "loss = −ln P", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      var loss = chip(700, 290, 220, 44, "loss = 0.51", C.red);
      var note = TX(g, 810, 366, "push y_w up, y_l down", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var cnt = makeCounters(g, [
        { label: "Δ log-ratio", c: C.sub, x: 260 },
        { label: "margin = β · Δ", c: C.teal, x: 500 },
        { label: "loss = −ln σ(margin)", c: C.red, x: 740 }
      ]);
      cnt.set(["0.8", "0.4", "0.51"]);
      return {
        update: function (t) {
          cA.setAttribute("opacity", ease(clamp(t * 5, 0, 1)).toFixed(2));
          ar1.setAttribute("opacity", ease(clamp((t - 0.12) * 5, 0, 1)).toFixed(2));
          cB.setAttribute("opacity", ease(clamp((t - 0.18) * 5, 0, 1)).toFixed(2));
          ar2.setAttribute("opacity", ease(clamp((t - 0.3) * 5, 0, 1)).toFixed(2));
          cC.setAttribute("opacity", ease(clamp((t - 0.36) * 5, 0, 1)).toFixed(2));
          curve.setAttribute("stroke-dashoffset", (L * (1 - ease(clamp((t - 0.42) * 2.2, 0, 1)))).toFixed(1));
          card.setAttribute("opacity", ease(clamp((t - 0.55) * 4, 0, 1)).toFixed(2));
          guides.setAttribute("opacity", ease(clamp((t - 0.7) * 4, 0, 1)).toFixed(2));
          dot.setAttribute("opacity", ease(clamp((t - 0.72) * 4, 0, 1)).toFixed(2));
          ml.setAttribute("opacity", ease(clamp((t - 0.76) * 4, 0, 1)).toFixed(2));
          loss.setAttribute("opacity", ease(clamp((t - 0.8) * 4, 0, 1)).toFixed(2));
          note.setAttribute("opacity", ease(clamp((t - 0.86) * 5, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 4 — beta scales everything ============ */
  step("Beta is the leash: how far the policy may drift from the reference before the loss reacts.",
    "small β = bold (margin ×20) · large β = timid — tune it like temperature",
    function (g) {
      TX(g, 40, 118, "Same pair, same log-ratio gap (Δ = 0.8) — only β changes.", { "font-size": 16 });
      /* legend */
      S("rect", { x: 380, y: 126, width: 14, height: 14, rx: 3, fill: C.teal }, g);
      TX(g, 400, 138, "σ(margin)", { "font-size": 13, fill: C.sub });
      S("rect", { x: 520, y: 126, width: 14, height: 14, rx: 3, fill: C.red }, g);
      TX(g, 540, 138, "loss = −ln σ", { "font-size": 13, fill: C.sub });
      var BASE = 360, MAXH = 170;
      var groups = [
        { cx: 240, b: "0.1", sig: 0.52, loss: 0.65 },
        { cx: 480, b: "0.5", sig: 0.60, loss: 0.51 },
        { cx: 720, b: "2", sig: 0.83, loss: 0.18 }
      ];
      var bars = [];
      groups.forEach(function (gr) {
        var gs = S("g", {}, g);
        /* sigma bar */
        var b1 = S("rect", { x: gr.cx - 70, y: BASE, width: 64, height: 0, rx: 4, fill: C.teal }, gs);
        var v1 = TX(gs, gr.cx - 38, BASE - 8, "", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
        /* loss bar */
        var b2 = S("rect", { x: gr.cx + 6, y: BASE, width: 64, height: 0, rx: 4, fill: C.red }, gs);
        var v2 = TX(gs, gr.cx + 38, BASE - 8, "", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.red });
        TX(gs, gr.cx, 382, "β = " + gr.b, { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
        bars.push({ b1: b1, b2: b2, v1: v1, v2: v2, gr: gr });
      });
      S("line", { x1: 120, y1: BASE, x2: 840, y2: BASE, stroke: C.line, "stroke-width": 2 }, g);
      var note = TX(g, 480, 404, "β = 2 trusts the reference (low loss, small push); β = 0.1 lets the policy roam (margin ×20 → σ = 0.83, but risky).", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
      note.setAttribute("opacity", 0);
      var cnt = makeCounters(g, [
        { label: "margin β=2 vs β=0.1", c: C.orange, x: 260 },
        { label: "loss at β=0.5", c: C.teal, x: 500 },
        { label: "loss at β=2", c: C.red, x: 740 }
      ]);
      cnt.set(["20×", "0.51", "0.18"]);
      return {
        update: function (t) {
          bars.forEach(function (b, i) {
            var tt = ease(clamp((t - 0.1 - i * 0.12) * 3, 0, 1));
            var h1 = b.gr.sig * MAXH * tt;
            var h2 = b.gr.loss * MAXH * tt;
            b.b1.setAttribute("height", h1.toFixed(1));
            b.b1.setAttribute("y", (BASE - h1).toFixed(1));
            b.b2.setAttribute("height", h2.toFixed(1));
            b.b2.setAttribute("y", (BASE - h2).toFixed(1));
            b.v1.setAttribute("y", (BASE - h1 - 8).toFixed(1));
            b.v1.setAttribute("opacity", tt.toFixed(2));
            b.v2.setAttribute("y", (BASE - h2 - 8).toFixed(1));
            b.v2.setAttribute("opacity", tt.toFixed(2));
            if (tt > 0.95) {
              b.v1.textContent = b.gr.sig.toFixed(2);
              b.v2.textContent = b.gr.loss.toFixed(2);
            } else {
              b.v1.textContent = "";
              b.v2.textContent = "";
            }
          });
          note.setAttribute("opacity", ease(clamp((t - 0.6) * 4, 0, 1)).toFixed(2));
        }
      };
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
    TX(svg, 40, 54, "DPO: the reward model is algebra", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Preference pairs train the policy directly — the Bradley–Terry likelihood, rewritten in log-ratios.", { "font-size": 17, fill: C.sub });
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