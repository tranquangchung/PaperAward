/* WaveGlow (arXiv 2018) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/waveglow-arxiv2018.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — serial vs parallel ============ */
  step("WaveNet writes audio one sample at a time, each stroke waiting on all previous ones; WaveGlow carves the whole waveform in a single forward pass.",
    "Same target quality, opposite execution: sequential recurrence versus one parallel invertible map.",
    function (g) {
      TX(g, 60, 130, "WaveNet — autoregressive", { "font-size": 19, "font-weight": 700, fill: C.red });
      TX(g, 540, 130, "WaveGlow — flow", { "font-size": 19, "font-weight": 700, fill: C.teal });
      S("line", { x1: 490, y1: 110, x2: 490, y2: 300, stroke: C.line, "stroke-width": 1 }, g);
      var boxesL = [], boxesR = [], i;
      for (i = 0; i < 8; i++) {
        boxesL.push(S("rect", { x: 60 + i * 48, y: 160, width: 40, height: 34, rx: 6, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g));
        boxesR.push(S("rect", { x: 540 + i * 48, y: 160, width: 40, height: 34, rx: 6, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g));
        if (i < 7) {
          S("path", { d: "M" + (101 + i * 48) + " 177 L " + (107 + i * 48) + " 177", stroke: C.dim, "stroke-width": 1.5, fill: "none" }, g);
        }
      }
      var dot = S("circle", { cx: 80, cy: 177, r: 7, fill: C.red, opacity: 0 }, g);
      TX(g, 60, 232, "sample t needs samples 1..t-1 first", { "font-size": 15, fill: C.sub });
      TX(g, 60, 258, "0.11 kHz — far below real time", { "font-size": 16, "font-weight": 700, fill: C.red });
      TX(g, 540, 232, "all samples depend only on z and mel", { "font-size": 15, fill: C.sub });
      TX(g, 540, 258, "520 kHz on one V100 GPU", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(g, 60, 310, "Real time needs 22,050 samples per second (22.05 kHz mel input).", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.red, label: "WaveNet kHz" },
        { x: 480, c: C.teal, label: "WaveGlow kHz" },
        { x: 760, c: C.orange, label: "speed-up x" }
      ]);
      return {
        update: function (t) {
          dot.setAttribute("opacity", clamp(t * 6, 0, 1));
          dot.setAttribute("cx", lerp(80, 420, ease(clamp((t - 0.05) / 0.55, 0, 1))));
          for (var i = 0; i < 8; i++) {
            var onL = (t - 0.05) / 0.55 > i / 8;
            boxesL[i].setAttribute("fill", onL ? "#3a1a24" : "#131a22");
            boxesL[i].setAttribute("stroke", onL ? C.red : C.line);
            var onR = ease(clamp((t - 0.6) / 0.15, 0, 1)) > 0.5;
            boxesR[i].setAttribute("fill", onR ? "#12312a" : "#131a22");
            boxesR[i].setAttribute("stroke", onR ? C.teal : C.line);
          }
          var e = ease(clamp((t - 0.6) / 0.3, 0, 1));
          if (t > 0.95) ctr.set(["0.11", "520", "4,700x"]);
          else ctr.set([(0.11 * ease(clamp(t / 0.5, 0, 1))).toFixed(2), String(Math.round(520 * e)), String(Math.round(4700 * e))]);
        }
      };
    });

  /* ============ scene 2 — the flow and its exact likelihood ============ */
  step("A normalizing flow maps Gaussian noise invertibly onto waveforms, so every waveform has an exact log-likelihood — and that one formula is the whole loss.",
    "Change of variables: log p(x) = log p(z) + the sum of log-Jacobian-determinants of every inverse step.",
    function (g) {
      var i, pts = "";
      for (i = 0; i <= 40; i++) {
        var u = -3 + i * 0.15;
        var y = 250 - 90 * Math.exp(-u * u / 2);
        pts += (i ? " L " : "M") + (170 + u * 28).toFixed(1) + " " + y.toFixed(1);
      }
      S("path", { d: "M 80 250 L 260 250", stroke: C.line, "stroke-width": 1.5, fill: "none" }, g);
      var bell = S("path", { d: pts, stroke: C.blue, "stroke-width": 2.5, fill: "none", opacity: 0 }, g);
      TX(g, 170, 140, "z ~ N(0, I)", { "font-size": 17, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      var chain = [], j;
      for (j = 0; j < 5; j++) {
        chain.push(S("rect", { x: 300 + j * 78, y: 190, width: 62, height: 36, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g));
        if (j < 4) S("path", { d: "M" + (362 + j * 78) + " 208 L " + (374 + j * 78) + " 208", stroke: C.dim, "stroke-width": 1.5, fill: "none" }, g);
      }
      TX(g, 486, 172, "f0 ∘ f1 ∘ ⋯ ∘ fk   (24 invertible steps)", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var wpts = "";
      for (i = 0; i <= 60; i++) {
        wpts += (i ? " L " : "M") + (720 + i * 3) + " " + (208 - 22 * Math.sin(i * 0.55) * Math.exp(-i / 90)).toFixed(1);
      }
      var wave = S("path", { d: wpts, stroke: C.teal, "stroke-width": 2, fill: "none" }, g);
      TX(g, 810, 250, "x — waveform", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var parts = [];
      for (j = 0; j < 6; j++) parts.push(S("circle", { cx: 170, cy: 208, r: 5, fill: C.orange, opacity: 0 }, g));
      var eq = TX(g, 480, 320, "log p(x) = log p(z) + Σ log |det J(f⁻¹(x))|", { "font-size": 21, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      TX(g, 480, 352, "exact likelihood via change of variables — the only training loss", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 }).setAttribute("opacity", 0);
      var sub2 = g.lastChild;
      var ctr = makeCounters(g, [
        { x: 300, c: C.blue, label: "invertible steps" },
        { x: 660, c: C.teal, label: "loss terms" }
      ]);
      return {
        update: function (t) {
          bell.setAttribute("opacity", clamp(t * 5, 0, 1));
          var e = ease(clamp((t - 0.15) / 0.45, 0, 1));
          for (var j = 0; j < 5; j++) {
            chain[j].setAttribute("stroke", e * 5 > j ? C.teal : C.line);
            chain[j].setAttribute("fill", e * 5 > j ? "#12312a" : "#131a22");
          }
          for (var p = 0; p < parts.length; p++) {
            var pt = ease(clamp((t - 0.1 - p * 0.06) / 0.6, 0, 1));
            parts[p].setAttribute("opacity", pt > 0 && pt < 1 ? 1 : 0);
            parts[p].setAttribute("cx", lerp(170, 880, pt));
          }
          eq.setAttribute("opacity", ease(clamp((t - 0.55) / 0.2, 0, 1)));
          sub2.setAttribute("opacity", ease(clamp((t - 0.65) / 0.2, 0, 1)));
          var e2 = ease(clamp((t - 0.5) / 0.3, 0, 1));
          if (t > 0.95) ctr.set(["24", "1"]);
          else ctr.set([String(Math.round(24 * e2)), String(Math.max(1, Math.round(e2)))]);
        }
      };
    });

  /* ============ scene 3 — anatomy of one flow step ============ */
  step("One coupling layer: a WaveNet reads the untouched half and the mel, predicts a scale and shift, and rescales only the other half — so the log-determinant is just log|s|.",
    "x_a passes through unchanged; only x_b is transformed; the Jacobian becomes triangular with diagonal s.",
    function (g) {
      function box(x, y, w, h, l1, l2, color) {
        var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: color, "stroke-width": 2 }, g);
        TX(g, x + w / 2, y + (l2 ? h / 2 - 4 : h / 2 + 5), l1, { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        if (l2) TX(g, x + w / 2, y + h / 2 + 15, l2, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        return r;
      }
      box(60, 110, 110, 44, "x_a", "unchanged half", C.dim);
      box(190, 110, 110, 44, "x_b", "transformed half", C.blue);
      var wn = box(60, 210, 240, 46, "WN(x_a, mel)", "8-layer dilated WaveNet", C.orange);
      box(60, 286, 240, 36, "upsampled mel", "", C.blue);
      var sChip = box(360, 196, 80, 34, "s", "scale", C.teal);
      var tChip = box(360, 244, 80, 34, "t", "shift", C.teal);
      var aff = box(500, 110, 190, 44, "x_b' = s ⊙ x_b + t", "", C.teal);
      var cat = box(740, 110, 170, 44, "concat(x_a, x_b')", "", C.ink);
      var a1 = S("path", { d: "M115 154 L 115 206", stroke: C.dim, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
      var a2 = S("path", { d: "M180 286 L 180 260", stroke: C.blue, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
      var a3 = S("path", { d: "M300 220 C 330 220 330 213 356 213", stroke: C.teal, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
      var a4 = S("path", { d: "M300 240 C 330 240 330 261 356 261", stroke: C.teal, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
      var a5 = S("path", { d: "M440 213 C 470 213 470 132 496 132", stroke: C.teal, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
      var a6 = S("path", { d: "M440 261 C 480 261 480 146 496 146", stroke: C.teal, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
      var a7 = S("path", { d: "M115 110 L 115 96 L 825 96 L 825 106", stroke: C.dim, "stroke-width": 1.5, fill: "none", "stroke-dasharray": "5 4", opacity: 0 }, g);
      var a8 = S("path", { d: "M690 132 L 736 132", stroke: C.dim, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
      var det = TX(g, 500, 230, "log |det J| = Σ log |s|", { "font-size": 22, "font-weight": 800, fill: C.teal, opacity: 0 });
      TX(g, 500, 262, "triangular Jacobian: identity block + diagonal s", { "font-size": 14, fill: C.dim, opacity: 0 }).setAttribute("opacity", 0);
      var sub3 = g.lastChild;
      TX(g, 500, 300, "no matrix inverse, no expensive determinant", { "font-size": 14, fill: C.dim, opacity: 0 }).setAttribute("opacity", 0);
      var sub4 = g.lastChild;
      return {
        update: function (t) {
          var e1 = ease(clamp((t - 0.05) / 0.15, 0, 1));
          a1.setAttribute("opacity", e1);
          var e2 = ease(clamp((t - 0.2) / 0.15, 0, 1));
          a2.setAttribute("opacity", e2);
          wn.setAttribute("stroke", e2 > 0.5 ? C.orange : C.line);
          var e3 = ease(clamp((t - 0.35) / 0.15, 0, 1));
          a3.setAttribute("opacity", e3); a4.setAttribute("opacity", e3);
          sChip.setAttribute("stroke", e3 > 0.5 ? C.teal : C.line);
          tChip.setAttribute("stroke", e3 > 0.5 ? C.teal : C.line);
          var e4 = ease(clamp((t - 0.5) / 0.15, 0, 1));
          a5.setAttribute("opacity", e4); a6.setAttribute("opacity", e4);
          aff.setAttribute("stroke", e4 > 0.5 ? C.teal : C.line);
          var e5 = ease(clamp((t - 0.65) / 0.15, 0, 1));
          a7.setAttribute("opacity", e5); a8.setAttribute("opacity", e5);
          cat.setAttribute("stroke", e5 > 0.5 ? C.ink : C.line);
          var e6 = ease(clamp((t - 0.8) / 0.2, 0, 1));
          det.setAttribute("opacity", e6);
          sub3.setAttribute("opacity", e6);
          sub4.setAttribute("opacity", e6);
        }
      };
    });
  /* ============ scene 4 — squeeze and early outputs ============ */
  step("The waveform is squeezed into 8-sample vectors so the flow's matrices have width, and every 4th coupling taps 2 channels of a partial estimate into z.",
    "Squeeze buys channel width; early outputs give the flow multi-scale context without another squeeze.",
    function (g) {
      var i, wpts = "";
      for (i = 0; i <= 120; i++) {
        wpts += (i ? " L " : "M") + (60 + i * 7) + " " + (140 - 26 * Math.sin(i * 0.4) * Math.exp(-i / 160)).toFixed(1);
      }
      var wave = S("path", { d: wpts, stroke: C.sub, "stroke-width": 1.5, fill: "none" }, g);
      TX(g, 60, 108, "waveform x — 22,050 samples/s", { "font-size": 15, fill: C.sub });
      var cells = [];
      for (i = 0; i < 8; i++) {
        cells.push(S("rect", { x: 60 + i * 34, y: 190, width: 28, height: 28, rx: 4, fill: "#131a22", stroke: C.blue, "stroke-width": 1.5 }, g));
      }
      var brace = S("rect", { x: 52, y: 182, width: 282, height: 44, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g);
      TX(g, 350, 210, "squeeze: every 8 adjacent samples become 8 channels of one vector", { "font-size": 15, fill: C.sub });
      var chain = [], taps = [];
      for (i = 0; i < 12; i++) {
        chain.push(S("rect", { x: 60 + i * 56, y: 270, width: 48, height: 36, rx: 6, fill: "#131a22", stroke: i % 4 === 3 ? C.teal : C.line, "stroke-width": 1.5 }, g));
        if (i % 4 === 3) taps.push(S("path", { d: "M" + (84 + i * 56) + " 306 L " + (84 + i * 56) + " 344", stroke: C.teal, "stroke-width": 1.5, fill: "none", opacity: 0 }, g));
      }
      TX(g, 60, 258, "12 flow steps: [invertible 1x1 conv → affine coupling] × 12", { "font-size": 14, fill: C.dim });
      for (i = 0; i < 12; i++) {
        TX(g, 84 + i * 56, 293, i % 2 ? "cpl" : "1x1", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      var zbox = S("rect", { x: 230, y: 344, width: 490, height: 52, rx: 8, fill: "#131a22", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var zlab = TX(g, 475, 366, "early outputs (2 ch) → z", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var zlab2 = TX(g, 475, 386, "z = concat(early outputs, final vector)", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var sub4a = TX(g, 735, 366, "no extra squeeze is added, so", { "font-size": 13, fill: C.dim, opacity: 0 });
      var sub4b = TX(g, 735, 384, "vectors get shorter throughout", { "font-size": 13, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 240, c: C.blue, label: "samples per vector" },
        { x: 520, c: C.teal, label: "flow steps" },
        { x: 780, c: C.orange, label: "early taps" }
      ]);
      return {
        update: function (t) {
          wave.setAttribute("opacity", 1 - ease(clamp((t - 0.15) / 0.2, 0, 1)) * 0.75);
          for (var i = 0; i < 8; i++) {
            var e = ease(clamp((t - 0.1 - i * 0.02) / 0.25, 0, 1));
            cells[i].setAttribute("stroke", e > 0.6 ? C.teal : C.blue);
            cells[i].setAttribute("fill", e > 0.6 ? "#12312a" : "#131a22");
          }
          brace.setAttribute("opacity", ease(clamp((t - 0.3) / 0.15, 0, 1)));
          for (var j = 0; j < 12; j++) {
            var on = ease(clamp((t - 0.35 - j * 0.03) / 0.1, 0, 1)) > 0.5;
            chain[j].setAttribute("fill", on ? "#12312a" : "#131a22");
          }
          for (var k = 0; k < taps.length; k++) {
            taps[k].setAttribute("opacity", ease(clamp((t - 0.5 - k * 0.08) / 0.12, 0, 1)));
          }
          var ez = ease(clamp((t - 0.75) / 0.2, 0, 1));
          zbox.setAttribute("opacity", ez);
          zlab.setAttribute("opacity", ez);
          zlab2.setAttribute("opacity", ez);
          sub4a.setAttribute("opacity", ez);
          sub4b.setAttribute("opacity", ez);
          var e2 = ease(clamp((t - 0.35) / 0.4, 0, 1));
          if (t > 0.95) ctr.set(["8", "12", "3"]);
          else ctr.set([String(Math.round(8 * e2)), String(Math.round(12 * e2)), String(Math.round(3 * ease(clamp((t - 0.5) / 0.3, 0, 1))))]);
        }
      };
    });

  /* ============ scene 5 — sampling: invert the flow in parallel ============ */
  step("Sampling runs the same network backwards: draw z from a slightly wider Gaussian, invert each coupling and convolution, unsqueeze — every sample in one pass.",
    "Training used sigma = sqrt(0.5); inference samples with sigma = 0.6, which sounds marginally better.",
    function (g) {
      function box(x, y, w, h, l1, l2, color) {
        var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: color, "stroke-width": 2 }, g);
        TX(g, x + w / 2, y + (l2 ? h / 2 - 4 : h / 2 + 5), l1, { "font-size": 14.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        if (l2) TX(g, x + w / 2, y + h / 2 + 15, l2, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        return r;
      }
      box(700, 120, 200, 48, "z ~ N(0, 0.6²)", "sampled latent", C.blue);
      box(480, 120, 190, 48, "invert coupling", "x_a = (x_a' - t)/s", C.teal);
      box(270, 120, 180, 48, "invert 1x1 conv", "W⁻¹ x", C.teal);
      box(80, 120, 160, 48, "unsqueeze", "back to samples", C.ink);
      var i, arrs = [];
      for (i = 0; i < 3; i++) {
        arrs.push(S("path", { d: "M" + (700 - i * 210) + " 144 L " + (674 - i * 210) + " 144", stroke: C.dim, "stroke-width": 2, fill: "none" }, g));
      }
      var parts = [];
      for (i = 0; i < 8; i++) parts.push(S("circle", { cx: 800, cy: 144, r: 5, fill: C.orange, opacity: 0 }, g));
      var wpts = "";
      for (i = 0; i <= 120; i++) {
        wpts += (i ? " L " : "M") + (80 + i * 6.6) + " " + (300 - 30 * Math.sin(i * 0.5) * Math.exp(-i / 130)).toFixed(1);
      }
      var wave = S("path", { d: wpts, stroke: C.teal, "stroke-width": 2, fill: "none", opacity: 0 }, g);
      TX(g, 80, 350, "one feed-forward pass writes the whole utterance — 520 kHz on a V100", { "font-size": 16, "font-weight": 700, fill: C.teal, opacity: 0 }).setAttribute("opacity", 0);
      var cap5 = g.lastChild;
      TX(g, 80, 250, "waveform out", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          for (var p = 0; p < parts.length; p++) {
            var pt = ease(clamp((t - 0.05 - p * 0.05) / 0.5, 0, 1));
            parts[p].setAttribute("opacity", pt > 0 && pt < 1 ? 1 : 0);
            parts[p].setAttribute("cx", lerp(800, 120, pt));
          }
          var ew = ease(clamp((t - 0.6) / 0.25, 0, 1));
          wave.setAttribute("opacity", ew);
          cap5.setAttribute("opacity", ease(clamp((t - 0.75) / 0.2, 0, 1)));
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("On LJ Speech, WaveGlow posts the highest MOS of the synthesized systems, and synthesizes roughly four thousand times faster than the paper's WaveNet.",
    "MOS from Table 1 (~1,000 MTurk ratings); rates measured on a single V100 (Section 3.5).",
    function (g) {
      TX(g, 60, 120, "MOS (Table 1)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var mos = [["Griffin-Lim", 3.823, C.blue], ["WaveNet", 3.885, C.blue], ["WaveGlow", 3.961, C.teal], ["Ground truth", 4.274, C.orange]];
      var bars = [], vals = [], i;
      for (i = 0; i < 4; i++) {
        var v = mos[i][1];
        var yPix = 390 - (v - 3.5) * 230;
        bars.push(S("rect", { x: 70 + i * 105, y: 390, width: 66, height: 0, rx: 4, fill: mos[i][2] }, g));
        vals.push(TX(g, 103 + i * 105, yPix - 8, v.toFixed(3), { "font-size": 14, "font-weight": 700, fill: mos[i][2], "text-anchor": "middle", opacity: 0 }));
        TX(g, 103 + i * 105, 408, mos[i][0], { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 560, 120, "Synthesis rate, kHz (V100)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var sp = [["WaveNet", 0.11, C.red, "0.11"], ["Griffin-Lim", 507, C.blue, "507"], ["WaveGlow", 520, C.teal, "520"], ["optimized est.", 2000, C.orange, "≈2,000"]];
      var sb = [], sv = [];
      for (i = 0; i < 4; i++) {
        TX(g, 560, 167 + i * 52, sp[i][0], { "font-size": 14, fill: C.sub });
        sb.push(S("rect", { x: 700, y: 152 + i * 52, width: 0, height: 20, rx: 4, fill: sp[i][2], opacity: sp[i][1] > 1500 ? 0.55 : 1 }, g));
        if (sp[i][1] > 1500) S("rect", { x: 700, y: 152 + i * 52, width: 220, height: 20, rx: 4, fill: "none", stroke: C.orange, "stroke-dasharray": "5 4", opacity: 0.8 }, g);
        sv.push(TX(g, sp[i][1] > 1500 ? 914 : 700 + Math.max(2, 220 * sp[i][1] / 2000) + 8, 167 + i * 52, sp[i][3], {
          "font-size": 13, "font-weight": 700, fill: sp[i][1] > 1500 ? C.bg : sp[i][2],
          "text-anchor": sp[i][1] > 1500 ? "end" : "start", opacity: 0
        }));
      }
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "WaveGlow MOS" },
        { x: 430, c: C.orange, label: "ground-truth MOS" },
        { x: 700, c: C.teal, label: "WaveGlow kHz" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) {
            var e = ease(clamp((t - 0.05 - i * 0.08) / 0.25, 0, 1));
            var yPix = 390 - (mos[i][1] - 3.5) * 230;
            bars[i].setAttribute("y", lerp(390, yPix, e));
            bars[i].setAttribute("height", (390 - yPix) * e);
            vals[i].setAttribute("opacity", e > 0.9 ? 1 : 0);
            var e2 = ease(clamp((t - 0.35 - i * 0.08) / 0.2, 0, 1));
            sb[i].setAttribute("width", Math.max(2, 220 * sp[i][1] / 2000) * e2);
            sv[i].setAttribute("opacity", e2 > 0.85 ? 1 : 0);
          }
          var e3 = ease(clamp((t - 0.6) / 0.3, 0, 1));
          if (t > 0.95) ctr.set(["3.961", "4.274", "520"]);
          else ctr.set([(3.961 * e3).toFixed(3), (4.274 * e3).toFixed(3), String(Math.round(520 * e3))]);
        }
      };
    });

  /* ============ mount ============ */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "WaveGlow: a flow-based parallel vocoder", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One network, one loss: WaveNet-quality audio at 520 kHz instead of 0.11 kHz.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { def: st, grp: grp, api: st.build(grp) };
    });

    var ctl = document.createElement("style");
    ctl.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 4px;font:14px/1.4 system-ui,sans-serif;color:#9aa8b6;}" +
      ".pwa-ctl button{background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font:inherit;}" +
      ".pwa-ctl button:hover{border-color:#2dd4a7;}" +
      ".pwa-ctl .pwa-cap{flex:1;text-align:center;color:#eef3f8;}" +
      ".pwa-ctl .pwa-ind{font-variant-numeric:tabular-nums;color:#66737f;}";
    document.head.appendChild(ctl);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    var bPrev = document.createElement("button"); bPrev.textContent = "◀ Prev";
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.textContent = "Next ▶";
    var capTx = document.createElement("span"); capTx.className = "pwa-cap";
    var indTx = document.createElement("span"); indTx.className = "pwa-ind";
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = new URLSearchParams(window.location.search).get("step");
      if (q) { idx = clamp(parseInt(q, 10) - 1 || 0, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { playing = false; t = 1; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].grp.setAttribute("display", i === idx ? "inline" : "none");
      footerTx.textContent = scenes[idx].def.footer;
      capTx.textContent = scenes[idx].def.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      scenes[idx].api.update(t);
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = Math.min(ts - last, 100); last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
        scenes[idx].api.update(clamp(t, 0, 1));
      }
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx + scenes.length - 1) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();