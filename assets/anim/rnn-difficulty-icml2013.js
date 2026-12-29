/* rnn-difficulty-icml2013 — animated explainer for Pascanu, Mikolov, Bengio,
 * ICML 2013, "On the Difficulty of Training Recurrent Neural Networks"
 * (arXiv 1211.5063).
 * Scenes: 1 the recurrent cell; 2 the unrolled BPTT chain; 3 the geometric
 * Jacobian product; 4 the error-surface wall; 5 gradient clipping;
 * 6 headline — temporal-order success rates from Figure 7.
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y, fill: C.sub, "font-size": 16 }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function fade(t, a, b) { return ease((t - a) / (b - a)); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function arrow(g, x1, y1, x2, y2, col) {
    var grp = S("g", { opacity: 0 }, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a - 0.5)) + " " + (y2 - 8 * Math.sin(a - 0.5)) +
         " L" + (x2 - 8 * Math.cos(a + 0.5)) + " " + (y2 - 8 * Math.sin(a + 0.5)) + " Z",
      fill: col || C.dim
    }, grp);
    return grp;
  }
  function box(g, x, y, w, h, lines, col) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: col || C.line, "stroke-width": 2 }, g);
    var out = [];
    lines.forEach(function (ln, i) {
      out.push(TX(g, x + w / 2, y + h / 2 + (i - (lines.length - 1) / 2) * 20 + 5, ln,
        { "font-size": 15, fill: C.ink, "text-anchor": "middle" }));
    });
    return out;
  }
  function curve(g, pts, col, wdt) {
    var d = "M" + pts.map(function (p) { return p[0] + " " + p[1]; }).join(" L");
    return S("path", { d: d, fill: "none", stroke: col, "stroke-width": wdt || 3, "stroke-linecap": "round" }, g);
  }
  function star(g, cx, cy, r, col) {
    var d = "";
    for (var i = 0; i < 10; i++) {
      var rr = i % 2 === 0 ? r : r * 0.45;
      var a = -Math.PI / 2 + i * Math.PI / 5;
      d += (i === 0 ? "M" : "L") + (cx + rr * Math.cos(a)).toFixed(1) + " " + (cy + rr * Math.sin(a)).toFixed(1);
    }
    return S("path", { d: d + "Z", fill: col, stroke: C.bg, "stroke-width": 1 }, g);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- scene 1: the recurrent cell ---- */
  step("One recurrent cell: the same weights at every step",
    "Step 1 — the hidden state xₜ mixes the new input uₜ with the old state through one shared matrix W_rec",
    function (g) {
      var u = S("g", { opacity: 0 }, g);
      box(u, 150, 290, 110, 60, ["uₜ"], C.blue);
      TX(u, 205, 385, "input at step t", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var node = S("g", { opacity: 0 }, g);
      S("circle", { cx: 470, cy: 320, r: 44, fill: "#141b23", stroke: C.teal, "stroke-width": 2 }, node);
      TX(node, 470, 328, "xₜ", { "font-size": 22, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(node, 470, 398, "hidden state", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var ain = S("g", { opacity: 0 }, g);
      arrow(ain, 264, 320, 418, 320, C.blue);
      TX(ain, 341, 306, "W_in", { "font-size": 15, fill: C.blue, "text-anchor": "middle" });
      var loop = S("g", { opacity: 0 }, g);
      S("path", { d: "M440 282 C415 200 545 195 508 279", fill: "none", stroke: C.orange, "stroke-width": 2 }, loop);
      var a0 = Math.atan2(279 - 240, 508 - 490);
      S("path", { d: "M508 279 L" + (508 - 8 * Math.cos(a0 - 0.5)) + " " + (279 - 8 * Math.sin(a0 - 0.5)) +
                   " L" + (508 - 8 * Math.cos(a0 + 0.5)) + " " + (279 - 8 * Math.sin(a0 + 0.5)) + " Z", fill: C.orange }, loop);
      TX(loop, 477, 205, "W_rec · xₜ₋₁", { "font-size": 15, fill: C.orange, "text-anchor": "middle" });
      var pulse = S("circle", { cx: 470, cy: 215, r: 5, fill: C.orange }, loop);
      var aout = S("g", { opacity: 0 }, g);
      arrow(aout, 516, 320, 636, 320, C.teal);
      box(aout, 640, 290, 130, 60, ["output oₜ"], C.teal);
      var eq = S("g", { opacity: 0 }, g);
      TX(eq, 150, 440, "xₜ = W_rec · σ(xₜ₋₁) + W_in · uₜ + b", { "font-size": 21, "font-weight": 700, fill: C.ink });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 150, 472, "One unit, one step — but memory travels through the loop, step after step", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          u.setAttribute("opacity", fade(t, 0.04, 0.14).toFixed(3));
          node.setAttribute("opacity", fade(t, 0.14, 0.24).toFixed(3));
          ain.setAttribute("opacity", fade(t, 0.26, 0.36).toFixed(3));
          loop.setAttribute("opacity", fade(t, 0.38, 0.5).toFixed(3));
          aout.setAttribute("opacity", fade(t, 0.52, 0.62).toFixed(3));
          eq.setAttribute("opacity", fade(t, 0.64, 0.78).toFixed(3));
          note.setAttribute("opacity", fade(t, 0.8, 0.92).toFixed(3));
          var px = 470 + 42 * Math.sin(t * 25), py = 240 - 20 * Math.cos(t * 25);
          pulse.setAttribute("cx", px.toFixed(1));
          pulse.setAttribute("cy", py.toFixed(1));
        }
      };
    });

  /* ---- scene 2: the unrolled BPTT chain ---- */
  step("Backprop through time: one matrix, multiplied again and again",
    "Step 2 — the gradient to step k is a product of t−k copies of W_recᵀ diag(σ′)",
    function (g) {
      TX(g, 90, 150, "∂xₜ/∂xₖ  =  ∏ᵢ₌ₖ₊₁ᵗ  W_recᵀ · diag(σ′(xᵢ₋₁))", { "font-size": 21, "font-weight": 700, fill: C.ink });
      TX(g, 90, 182, "Every hop back in time reuses the same matrix — the gradient is a chain product", { "font-size": 15, fill: C.sub });
      var N = 6, i;
      var nodes = [], fwd = [], bwd = [];
      for (i = 0; i < N; i++) {
        var cx = 95 + i * 148;
        nodes.push(S("g", { opacity: 0 }, g));
        S("circle", { cx: cx, cy: 300, r: 26, fill: "#141b23", stroke: C.teal, "stroke-width": 2 }, nodes[i]);
        TX(nodes[i], cx, 307, "x" + (i + 1), { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
        var ia = arrow(nodes[i], cx, 390, cx, 332, C.blue);
        ia.setAttribute("opacity", 1);
        if (i < N - 1) fwd.push(arrow(g, cx + 28, 296, cx + 148 - 28, 296, C.teal));
        if (i < N - 1) bwd.push(arrow(g, cx + 148 - 30, 350, cx + 30, 350, C.red));
      }
      TX(g, 95, 415, "uₜ inputs", { "font-size": 14, fill: C.blue });
      TX(g, 262, 378, "backward: ∂E/θ", { "font-size": 15, fill: C.red });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 90, 462, "To teach step k about an event t−k steps ago, the signal survives " + (N - 1) + " multiplications", { "font-size": 15, fill: C.ink });
      return {
        update: function (t) {
          nodes.forEach(function (n, j) {
            n.setAttribute("opacity", fade(t, 0.04 + j * 0.03, 0.12 + j * 0.03).toFixed(3));
          });
          fwd.forEach(function (f, j) {
            f.setAttribute("opacity", fade(t, 0.2 + j * 0.02, 0.26 + j * 0.02).toFixed(3));
          });
          for (var j = 0; j < bwd.length; j++) {
            bwd[j].setAttribute("opacity", fade(t, 0.4 + (N - 2 - j) * 0.05, 0.46 + (N - 2 - j) * 0.05).toFixed(3));
          }
          note.setAttribute("opacity", fade(t, 0.72, 0.86).toFixed(3));
        }
      };
    });
  /* ---- scene 3: the geometric Jacobian product ---- */
  step("Geometric product: signals vanish or explode with distance",
    "Step 3 — if the Jacobian norm is bounded by γ < 1, the chain product decays like γᵗ⁻ᵏ: long memory dies",
    function (g) {
      var ax = S("g", { opacity: 0 }, g);
      S("line", { x1: 110, y1: 400, x2: 520, y2: 400, stroke: C.dim, "stroke-width": 1 }, ax);
      S("line", { x1: 110, y1: 400, x2: 110, y2: 150, stroke: C.dim, "stroke-width": 1 }, ax);
      for (var d = 0; d <= 6; d++) {
        TX(ax, 110 + d * 66, 424, String(d), { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      TX(ax, 315, 452, "steps back in time (t − k)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(ax, 60, 166, "‖∂xₜ/∂xₖ‖", { "font-size": 15, fill: C.sub });
      var van = S("g", { opacity: 0 }, g);
      var vp = [];
      for (var i = 0; i <= 6; i++) vp.push([110 + i * 66, 400 - 210 * Math.pow(0.55, i)]);
      var vc = curve(van, vp, C.teal, 3);
      TX(van, 340, 336, "vanishing", { "font-size": 15, "font-weight": 700, fill: C.teal });
      var exp = S("g", { opacity: 0 }, g);
      var ec = curve(exp, [[110, 190], [145, 178], [185, 168], [230, 161], [285, 158]], C.red, 3);
      TX(exp, 300, 176, "exploding", { "font-size": 15, "font-weight": 700, fill: C.red });
      var flat = S("g", { opacity: 0 }, g);
      S("line", { x1: 110, y1: 190, x2: 506, y2: 190, stroke: C.blue, "stroke-width": 3, "stroke-dasharray": "7 6" }, flat);
      var leg = S("g", { opacity: 0 }, g);
      S("line", { x1: 560, y1: 176, x2: 588, y2: 176, stroke: C.teal, "stroke-width": 3 }, leg);
      TX(leg, 596, 181, "γ < 1 : no trace far away", { "font-size": 14, fill: C.sub });
      S("line", { x1: 560, y1: 206, x2: 588, y2: 206, stroke: C.red, "stroke-width": 3 }, leg);
      TX(leg, 596, 211, "γ > 1 : updates blow up", { "font-size": 14, fill: C.sub });
      S("line", { x1: 560, y1: 236, x2: 588, y2: 236, stroke: C.blue, "stroke-width": 3, "stroke-dasharray": "7 6" }, leg);
      TX(leg, 596, 241, "γ ≈ 1 : the only regime that keeps memory", { "font-size": 14, fill: C.sub });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 560, 296, "‖W_recᵀ diag(σ′)‖ ≤ γ < 1", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(note, 560, 328, "⇒  ‖∂xₜ/∂xₖ‖ ≤ ηᵗ⁻", { "font-size": 17, fill: C.ink });
      TX(note, 560, 372, "Geometric decay or growth —", { "font-size": 15, fill: C.sub });
      TX(note, 560, 396, "no middle ground for long gaps.", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          ax.setAttribute("opacity", fade(t, 0.04, 0.14).toFixed(3));
          var e1 = ease(fade(t, 0.14, 0.34)), e2 = ease(fade(t, 0.24, 0.44));
          vc.setAttribute("stroke-dasharray", "600"); vc.setAttribute("stroke-dashoffset", (600 * (1 - e1)).toFixed(1));
          van.setAttribute("opacity", fade(t, 0.14, 0.24).toFixed(3));
          ec.setAttribute("stroke-dasharray", "600"); ec.setAttribute("stroke-dashoffset", (600 * (1 - e2)).toFixed(1));
          exp.setAttribute("opacity", fade(t, 0.24, 0.34).toFixed(3));
          flat.setAttribute("opacity", fade(t, 0.46, 0.58).toFixed(3));
          leg.setAttribute("opacity", fade(t, 0.42, 0.56).toFixed(3));
          note.setAttribute("opacity", fade(t, 0.62, 0.8).toFixed(3));
        }
      };
    });

  /* ---- scene 4: the error-surface wall ---- */
  step("The error surface has high-curvature walls",
    "Step 4 — plain gradient descent bounces between steep walls; a rescaled step can cross one (Figure 6)",
    function (g) {
      var base = S("g", { opacity: 0 }, g);
      S("line", { x1: 130, y1: 400, x2: 830, y2: 400, stroke: C.dim, "stroke-width": 2 }, base);
      TX(base, 480, 428, "parameter space", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(base, 130, 150, "error E", { "font-size": 15, fill: C.sub });
      var w1 = S("path", { d: "M370 400 C345 320 395 240 378 165", fill: "none", stroke: C.red, "stroke-width": 4, opacity: 0 }, g);
      var w2 = S("path", { d: "M610 400 C585 320 635 240 618 165", fill: "none", stroke: C.red, "stroke-width": 4, opacity: 0 }, g);
      var wl = S("g", { opacity: 0 }, g);
      TX(wl, 378, 148, "wall of high curvature", { "font-size": 15, fill: C.red, "text-anchor": "middle" });
      TX(wl, 378, 452, "steep sides: gradients point along the wall, not down it", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var zig = S("path", {
        d: "M400 392 L585 372 L402 356 L583 338 L404 324",
        fill: "none", stroke: C.blue, "stroke-width": 3, "stroke-linejoin": "round", opacity: 0
      }, g);
      var zl = S("g", { opacity: 0 }, g);
      TX(zl, 490, 274, "SGD bounces between walls,", { "font-size": 15, fill: C.blue, "text-anchor": "middle" });
      TX(zl, 490, 296, "making no progress", { "font-size": 15, fill: C.blue, "text-anchor": "middle" });
      var leap = S("g", { opacity: 0 }, g);
      var lp = S("line", { x1: 300, y1: 240, x2: 700, y2: 240, stroke: C.purple, "stroke-width": 3, "stroke-dasharray": "8 6" }, leap);
      S("path", { d: "M700 240 L688 234 L688 246 Z", fill: C.purple }, leap);
      TX(leap, 505, 212, "clipped step:", { "font-size": 15, fill: C.purple, "text-anchor": "middle" });
      TX(leap, 505, 232, "rescale, then cross", { "font-size": 15, fill: C.purple, "text-anchor": "middle" });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 130, 480, "Figure 6: solid = standard trajectories; dashed arrow = gradient rescaled to a fixed size above threshold", { "font-size": 15, fill: C.ink });
      return {
        update: function (t) {
          base.setAttribute("opacity", fade(t, 0.04, 0.14).toFixed(3));
          w1.setAttribute("opacity", fade(t, 0.12, 0.22).toFixed(3));
          w2.setAttribute("opacity", fade(t, 0.18, 0.28).toFixed(3));
          wl.setAttribute("opacity", fade(t, 0.26, 0.36).toFixed(3));
          zig.setAttribute("opacity", fade(t, 0.36, 0.44).toFixed(3));
          zig.setAttribute("stroke-dasharray", "800");
          zig.setAttribute("stroke-dashoffset", (800 * (1 - ease(fade(t, 0.36, 0.56)))).toFixed(1));
          zl.setAttribute("opacity", fade(t, 0.5, 0.6).toFixed(3));
          leap.setAttribute("opacity", fade(t, 0.6, 0.72).toFixed(3));
          lp.setAttribute("stroke-dashoffset", (-40 * t).toFixed(1));
          note.setAttribute("opacity", fade(t, 0.76, 0.9).toFixed(3));
        }
      };
    });
  /* ---- scene 5: gradient clipping ---- */
  step("Clip: keep the direction, cap the size",
    "Step 5 — when ‖ĝ‖ ≥ threshold, rescale to the threshold; the paper uses threshold 6 and a 10× larger learning rate",
    function (g) {
      var ax = S("g", { opacity: 0 }, g);
      S("line", { x1: 120, y1: 400, x2: 560, y2: 400, stroke: C.line, "stroke-width": 1 }, ax);
      S("line", { x1: 120, y1: 400, x2: 120, y2: 150, stroke: C.line, "stroke-width": 1 }, ax);
      var red = curve(g, [[120, 400], [470, 210]], C.red, 5);
      var teal = curve(g, [[120, 400], [270, 321]], C.teal, 5);
      var rl = S("g", { opacity: 0 }, g);
      S("path", { d: "M470 210 L455 214 L462 228 Z", fill: C.red }, rl);
      TX(rl, 480, 200, "ĝ  (‖ĝ‖ = 14)", { "font-size": 16, "font-weight": 700, fill: C.red });
      var tl = S("g", { opacity: 0 }, g);
      S("path", { d: "M270 321 L256 325 L262 338 Z", fill: C.teal }, tl);
      TX(tl, 250, 355, "clipped: ‖ĝ‖ = 6", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(tl, 250, 379, "same direction", { "font-size": 14, fill: C.sub });
      var fbox = S("g", { opacity: 0 }, g);
      box(fbox, 600, 190, 300, 90, [], C.purple);
      TX(fbox, 750, 228, "if ‖ĝ‖ ≥ threshold:", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(fbox, 750, 258, "ĝ ← (threshold / ‖ĝ‖) · ĝ", { "font-size": 18, fill: C.purple, "text-anchor": "middle" });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 600, 320, "threshold = 6 in all experiments", { "font-size": 15, fill: C.ink });
      TX(note, 600, 348, "one huge batch gradient can no", { "font-size": 15, fill: C.sub });
      TX(note, 600, 372, "longer throw the run off course", { "font-size": 15, fill: C.sub });
      TX(note, 600, 404, "with clipping the learning rate", { "font-size": 15, fill: C.sub });
      TX(note, 600, 428, "goes 0.001 → 0.01 (10× faster)", { "font-size": 15, fill: C.teal });
      return {
        update: function (t) {
          ax.setAttribute("opacity", fade(t, 0.04, 0.12).toFixed(3));
          var e1 = ease(fade(t, 0.1, 0.3));
          red.setAttribute("stroke-dasharray", "400"); red.setAttribute("stroke-dashoffset", (400 * (1 - e1)).toFixed(1));
          rl.setAttribute("opacity", fade(t, 0.28, 0.38).toFixed(3));
          var e2 = ease(fade(t, 0.4, 0.56));
          teal.setAttribute("stroke-dasharray", "180"); teal.setAttribute("stroke-dashoffset", (180 * (1 - e2)).toFixed(1));
          tl.setAttribute("opacity", fade(t, 0.54, 0.64).toFixed(3));
          fbox.setAttribute("opacity", fade(t, 0.62, 0.76).toFixed(3));
          note.setAttribute("opacity", fade(t, 0.78, 0.92).toFixed(3));
        }
      };
    });

  /* ---- scene 6: headline — Figure 7 temporal order ---- */
  step("Headline: clip + regularize solves what plain SGD cannot",
    "Step 6 — Figure 7: temporal order — SGD-CR reaches 100% success up to length 200; SGD and SGD-C fail past 20",
    function (g) {
      var ax = S("g", { opacity: 0 }, g);
      S("line", { x1: 110, y1: 400, x2: 520, y2: 400, stroke: C.dim, "stroke-width": 1 }, ax);
      S("line", { x1: 110, y1: 400, x2: 110, y2: 150, stroke: C.dim, "stroke-width": 1 }, ax);
      var xf = function (L) { return 110 + (Math.log(L) - Math.log(5)) / (Math.log(250) - Math.log(5)) * 400; };
      var yf = function (a) { return 400 - a * 230; };
      [10, 20, 50, 100, 200].forEach(function (L) {
        S("line", { x1: xf(L), y1: 400, x2: xf(L), y2: 405, stroke: C.dim, "stroke-width": 1 }, ax);
        TX(ax, xf(L), 424, String(L), { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      });
      TX(ax, 315, 452, "sequence length (log scale)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      [0, 0.5, 1].forEach(function (a) {
        TX(ax, 96, yf(a) + 5, a.toFixed(1), { "font-size": 13, fill: C.sub, "text-anchor": "end" });
      });
      var mk = function (pts) { return pts.map(function (p) { return [xf(p[0]), yf(p[1])]; }); };
      var cSGD = curve(g, mk([[5, 0.72], [10, 0.58], [20, 0.34], [50, 0.1], [100, 0.02], [200, 0.0]]), C.red, 3);
      var cSGDC = curve(g, mk([[5, 0.78], [10, 0.64], [20, 0.45], [50, 0.16], [100, 0.05], [200, 0.02]]), C.blue, 3);
      var cCR = curve(g, mk([[5, 1.0], [10, 1.0], [20, 1.0], [50, 1.0], [100, 1.0], [200, 1.0]]), C.teal, 4);
      var leg = S("g", { opacity: 0 }, g);
      S("line", { x1: 120, y1: 476, x2: 148, y2: 476, stroke: C.teal, "stroke-width": 4 }, leg);
      TX(leg, 156, 481, "SGD-CR (clip + regularizer)", { "font-size": 14, fill: C.sub });
      S("line", { x1: 360, y1: 476, x2: 388, y2: 476, stroke: C.blue, "stroke-width": 3 }, leg);
      TX(leg, 396, 481, "SGD-C (clip only)", { "font-size": 14, fill: C.sub });
      S("line", { x1: 560, y1: 476, x2: 588, y2: 476, stroke: C.red, "stroke-width": 3 }, leg);
      TX(leg, 596, 481, "SGD", { "font-size": 14, fill: C.sub });
      var st = S("g", { opacity: 0 }, g);
      star(st, xf(200), yf(1.0), 9, C.teal);
      TX(st, xf(200) - 8, yf(1.0) - 14, "100% up to 200", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "end" });
      S("line", { x1: xf(20), y1: 160, x2: xf(20), y2: 400, stroke: C.orange, "stroke-width": 1, "stroke-dasharray": "4 4" }, st);
      TX(st, xf(20) + 8, 244, "past 20 steps,", { "font-size": 13, fill: C.orange });
      TX(st, xf(20) + 8, 262, "SGD & SGD-C die", { "font-size": 13, fill: C.orange });
      var rt = S("g", { opacity: 0 }, g);
      TX(rt, 580, 180, "The task", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(rt, 580, 208, "symbol stream; A/B marks at start + middle;", { "font-size": 14, fill: C.sub });
      TX(rt, 580, 230, "classify the order (AA/AB/BA/BB) at the end", { "font-size": 14, fill: C.sub });
      TX(rt, 580, 270, "Why it matters", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(rt, 580, 298, "Long memory needs gradients that survive", { "font-size": 14, fill: C.sub });
      TX(rt, 580, 320, "hundreds of multiplications — clipping", { "font-size": 14, fill: C.sub });
      TX(rt, 580, 342, "plus regularization keeps them alive", { "font-size": 14, fill: C.sub });
      TX(rt, 580, 382, "A single model trained on lengths 50–200", { "font-size": 14, fill: C.teal });
      TX(rt, 580, 404, "generalizes to sequences twice as long", { "font-size": 14, fill: C.teal });
      return {
        update: function (t) {
          ax.setAttribute("opacity", fade(t, 0.04, 0.14).toFixed(3));
          [[cCR, 0.12, 0.34], [cSGDC, 0.2, 0.4], [cSGD, 0.26, 0.46]].forEach(function (cc) {
            var e = ease(fade(t, cc[1], cc[2]));
            cc[0].setAttribute("stroke-dasharray", "700");
            cc[0].setAttribute("stroke-dashoffset", (700 * (1 - e)).toFixed(1));
          });
          leg.setAttribute("opacity", fade(t, 0.34, 0.46).toFixed(3));
          st.setAttribute("opacity", fade(t, 0.5, 0.64).toFixed(3));
          rt.setAttribute("opacity", fade(t, 0.6, 0.78).toFixed(3));
        }
      };
    });
  /* ============ engine (same as the other paper animations) ============ */
  var DUR = 2800, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Why RNNs struggle to learn long memory", { "font-size": 32, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Pascanu, Mikolov, Bengio — ICML 2013 (arXiv 1211.5063)",
      { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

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