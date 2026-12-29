/* intriguing-iclr2014 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/superb-interspeech2021.js.
 * Usage: <script src="assets/anim/intriguing-iclr2014.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowMarker(g, id, color) {
    var defs = S("defs", null, g);
    var mk = S("marker", { id: id, viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
    S("path", { d: "M0 0 L10 5 L0 10 z", fill: color }, mk);
  }

  /* small stylized "digit image" tile */
  function tile(parent, x, y, s, stroke, d) {
    S("rect", { x: x, y: y, width: s, height: s, rx: 6, fill: "#1a222c", stroke: C.grey, "stroke-width": 1 }, parent);
    S("path", { d: d, stroke: stroke, "stroke-width": 3, fill: "none", "stroke-linecap": "round" }, parent);
  }

  /* ============ scene 1 — two assumptions, both wrong ============ */
  step("Before 2013, trained networks were assumed smooth and semantic. This paper shows both assumptions fail — on MNIST, AlexNet and a 1B-parameter net.",
    "3 testbeds · MNIST nets · AlexNet on ImageNet · QuocNet ~1B params on 10M images",
    function (g) {
      arrowMarker(g, "arrS1", C.dim);
      S("rect", { x: 60, y: 120, width: 380, height: 170, rx: 12, fill: "#3d1f2a", stroke: C.red, "stroke-width": 2 }, g);
      TX(g, 80, 154, "ASSUMED", { "font-size": 17, "font-weight": 800, fill: C.red });
      TX(g, 80, 184, "Nearby images get the same", { "font-size": 14, fill: C.sub });
      TX(g, 80, 206, "prediction (smoothness prior).", { "font-size": 14, fill: C.sub });
      TX(g, 80, 236, "Hidden units encode concepts —", { "font-size": 14, fill: C.sub });
      TX(g, 80, 258, "a 'cat detector' lives somewhere.", { "font-size": 14, fill: C.sub });
      S("path", { d: "M 444 205 L 508 205", stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arrS1)", fill: "none" }, g);
      S("rect", { x: 512, y: 120, width: 388, height: 170, rx: 12, fill: "#12352c", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 532, 154, "FOUND", { "font-size": 17, "font-weight": 800, fill: C.teal });
      TX(g, 532, 184, "Invisible, non-random noise flips", { "font-size": 14, fill: C.sub });
      TX(g, 532, 206, "confident predictions — and transfers.", { "font-size": 14, fill: C.sub });
      TX(g, 532, 236, "Random directions of activations", { "font-size": 14, fill: C.sub });
      TX(g, 532, 258, "point at images as meaningfully.", { "font-size": 14, fill: C.sub });
      var note = TX(g, 60, 330, "The paper measures both: visualize units, then attack the decision boundary.", { "font-size": 15, fill: C.orange, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "MNIST models trained" },
        { x: 480, c: C.blue, label: "ImageNet net (AlexNet)" },
        { x: 780, c: C.orange, label: "QuocNet params (billions)" }
      ]);
      return {
        update: function (t) {
          note.setAttribute("opacity", clamp(t * 3 - 2, 0, 1));
          ctr.set([String(Math.round(6 * ease(clamp(t * 3, 0, 1)))), String(Math.round(1 * ease(clamp(t * 3 - 0.8, 0, 1)))), (1 * ease(clamp(t * 3 - 1.6, 0, 1))).toFixed(1)]);
        }
      };
    });

  /* ============ scene 2 — units vs random directions ============ */
  step("Property 1: probing unit i by argmax over images of ⟨φ(x), eᵢ⟩ gives semantic images — but a random direction v gives equally semantic images.",
    "Figures 1–4: no distinction between individual units and random linear combinations of them",
    function (g) {
      TX(g, 60, 126, "NATURAL BASIS  eᵢ", { "font-size": 15, "font-weight": 800, fill: C.teal });
      TX(g, 560, 126, "RANDOM DIRECTION  v", { "font-size": 15, "font-weight": 800, fill: C.purple });
      var left = [], right = [], i;
      /* digit strokes as absolute coords; o = tile left edge, y band 165..210 */
      function digsAt(o) {
        return [
          "M " + (o + 20) + " 205 Q " + (o + 30) + " 165 " + (o + 55) + " 170 Q " + (o + 75) + " 175 " + (o + 70) + " 200",
          "M " + (o + 25) + " 170 L " + (o + 55) + " 170 L " + (o + 40) + " 210 M " + (o + 25) + " 210 L " + (o + 60) + " 210",
          "M " + (o + 30) + " 205 Q " + (o + 25) + " 165 " + (o + 50) + " 167 Q " + (o + 78) + " 167 " + (o + 72) + " 190 Q " + (o + 68) + " 203 " + (o + 45) + " 200"
        ];
      }
      var labs = ["loop", "corner", "hook"];
      for (i = 0; i < 3; i++) {
        var lg = S("g", { opacity: 0 }, g);
        tile(lg, 60 + i * 150, 145, 90, C.teal, digsAt(60 + i * 150)[i]);
        TX(lg, 60 + i * 150 + 45, 258, "unit " + (i + 1) + ": “" + labs[i] + "”", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
        left.push(lg);
        var rg = S("g", { opacity: 0 }, g);
        tile(rg, 560 + i * 150, 145, 90, C.purple, digsAt(560 + i * 150)[(i + 1) % 3]);
        TX(rg, 560 + i * 150 + 45, 258, "dir " + (i + 1) + ": “" + labs[(i + 1) % 3] + "”", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
        right.push(rg);
      }
      S("path", { d: "M 528 190 L 548 190", stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arrS1)", fill: "none", opacity: 0 }, g);
      var eq = TX(g, 480, 196, "≈", { "font-size": 34, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 60, 320, "x′ = argmax ⟨φ(x), eᵢ⟩   vs   x′ = argmax ⟨φ(x), v⟩  —  both rows meaningful.", { "font-size": 15, fill: C.sub, opacity: 0 });
      var note2 = TX(g, 60, 348, "So meaning lives in the activation SPACE, not in any single neuron.", { "font-size": 15, fill: C.orange, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "units probed" },
        { x: 480, c: C.purple, label: "random directions" },
        { x: 780, c: C.ink, label: "verdict" }
      ]);
      return {
        update: function (t) {
          for (var k = 0; k < left.length; k++) {
            left[k].setAttribute("opacity", clamp(t * 3.4 - k * 0.35, 0, 1));
            right[k].setAttribute("opacity", clamp(t * 3.4 - 1.2 - k * 0.35, 0, 1));
          }
          eq.setAttribute("opacity", clamp(t * 3.4 - 1.4, 0, 1));
          note.setAttribute("opacity", clamp(t * 3 - 1.8, 0, 1));
          note2.setAttribute("opacity", clamp(t * 3 - 2, 0, 1));
          ctr.set([String(Math.round(3 * ease(clamp(t * 3, 0, 1)))), String(Math.round(3 * ease(clamp(t * 3 - 1.2, 0, 1)))), t > 0.75 ? "≈" : "…"]);
        }
      };
    });

  /* ============ scene 3 — the attack: closest look-alike ============ */
  step("Property 2: minimize ‖r‖₂ so the network says a chosen label l — AlexNet's 64 random examples ALL flip to 'ostrich, Struthio camelus'.",
    "min ‖r‖₂ s.t. f(x+r)=l, x+r∈[0,1]^m · penalty L-BFGS · line search on c",
    function (g) {
      arrowMarker(g, "arrS3", C.dim);
      var a = S("g", { opacity: 0 }, g);
      tile(a, 80, 160, 120, C.teal, "M 110 250 Q 105 185 145 180 Q 185 178 178 225 Q 172 252 130 248");
      TX(a, 140, 305, "x — correct label", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      var b = S("g", { opacity: 0 }, g);
      S("rect", { x: 290, y: 160, width: 120, height: 120, rx: 6, fill: "#241a33", stroke: C.purple, "stroke-width": 1 }, b);
      var j = "", s, p;
      for (s = 0; s < 8; s++) for (p = 0; p < 8; p++) {
        if ((s * 8 + p) % 3 === 0) j += "M " + (296 + p * 14) + " " + (166 + s * 14) + " l 8 8 ";
      }
      S("path", { d: j, stroke: C.purple, "stroke-width": 2, fill: "none", opacity: 0.8 }, b);
      TX(b, 350, 305, "difference ×10", { "font-size": 13, "text-anchor": "middle", fill: C.purple });
      var c2 = S("g", { opacity: 0 }, g);
      tile(c2, 500, 160, 120, C.red, "M 530 250 Q 525 185 565 180 Q 605 178 598 225 Q 592 252 550 248");
      TX(c2, 560, 305, "x′ → “ostrich, Struthio camelus”", { "font-size": 13, "text-anchor": "middle", fill: C.red });
      S("path", { d: "M 210 220 L 280 220", stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arrS3)", fill: "none" }, g);
      S("path", { d: "M 420 220 L 490 220", stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arrS3)", fill: "none" }, g);
      var note = TX(g, 60, 345, "Strictly random examples, no postselection — every one flipped. Distortion = RMS pixel change.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "examples tested" },
        { x: 480, c: C.red, label: "flipped to ostrich" },
        { x: 780, c: C.orange, label: "average distortion" }
      ]);
      return {
        update: function (t) {
          a.setAttribute("opacity", clamp(t * 3, 0, 1));
          b.setAttribute("opacity", clamp(t * 3 - 0.8, 0, 1));
          c2.setAttribute("opacity", clamp(t * 3 - 1.6, 0, 1));
          note.setAttribute("opacity", clamp(t * 3 - 2.2, 0, 1));
          ctr.set([String(Math.round(64 * ease(clamp(t * 3, 0, 1)))), String(Math.round(64 * ease(clamp(t * 3 - 1.6, 0, 1)))), (0.006508 * ease(clamp(t * 3 - 1.6, 0, 1))).toFixed(6)]);
        }
      };
    });

  /* ============ scene 4 — why: jagged decision regions ============ */
  step("Why? The learned map is not smooth: decision regions have thin pockets — adversarial examples are astronomically rare under the data, yet dense near every test case.",
    "Like ℚ inside ℝ: individually rare, present virtually everywhere",
    function (g) {
      S("rect", { x: 60, y: 120, width: 420, height: 240, rx: 12, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
      var jag = S("path", {
        d: "M 100 340 L 150 250 L 180 300 L 220 180 L 260 260 L 300 150 L 340 240 L 380 170 L 420 280 L 450 200",
        stroke: C.orange, "stroke-width": 2.5, fill: "none", "stroke-linejoin": "round"
      }, g);
      TX(g, 80, 148, "learned decision boundary (pixel space)", { "font-size": 13, fill: C.dim });
      var p1 = S("circle", { cx: 300, cy: 210, r: 7, fill: C.teal }, g);
      var p2 = S("circle", { cx: 300, cy: 210, r: 7, fill: C.red, opacity: 0 }, g);
      var lx = TX(g, 330, 190, "x", { "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 });
      var lx2 = TX(g, 60, 392, "x′  (MNIST: Δ = 0.058 RMS — barely visible, flips the label)", { "font-size": 14, fill: C.red, opacity: 0 });
      var r1 = TX(g, 510, 160, "Smooth prior:", { "font-size": 15, "font-weight": 700, fill: C.sub });
      TX(g, 510, 186, "real data varies smoothly, so small", { "font-size": 13, fill: C.dim });
      TX(g, 510, 206, "input changes ⇒ small output changes.", { "font-size": 13, fill: C.dim });
      var r2 = TX(g, 510, 250, "Learned reality:", { "font-size": 15, "font-weight": 700, fill: C.orange, opacity: 0 });
      var b1 = TX(g, 510, 276, "the trained map folds space into thin,", { "font-size": 13, fill: C.sub, opacity: 0 });
      var b2 = TX(g, 510, 296, "low-probability pockets. Optimization", { "font-size": 13, fill: C.sub, opacity: 0 });
      var b3 = TX(g, 510, 316, "finds them from any starting image.", { "font-size": 13, fill: C.sub, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 300, c: C.red, label: "MNIST distortion (FC100-100-10)" },
        { x: 660, c: C.orange, label: "of 64 AlexNet examples flipped" }
      ]);
      return {
        update: function (t) {
          var e1 = clamp(t * 3 - 1, 0, 1);
          p2.setAttribute("cx", 300 + 60 * ease(e1));
          p2.setAttribute("cy", 210 + 50 * ease(e1));
          p2.setAttribute("opacity", e1 > 0 ? 1 : 0);
          var lab = clamp(t * 3 - 1.6, 0, 1);
          lx.setAttribute("opacity", clamp(t * 3 - 0.6, 0, 1));
          lx2.setAttribute("opacity", lab);
          r2.setAttribute("opacity", lab);
          b1.setAttribute("opacity", clamp(t * 3 - 1.7, 0, 1));
          b2.setAttribute("opacity", clamp(t * 3 - 1.8, 0, 1));
          b3.setAttribute("opacity", clamp(t * 3 - 1.9, 0, 1));
          jag.setAttribute("stroke-width", 2.5 + 1.5 * ease(clamp(t * 3 - 2, 0, 1)));
          ctr.set([(0.058 * ease(clamp(t * 3 - 1.8, 0, 1))).toFixed(3), String(Math.round(64 * ease(clamp(t * 3 - 2, 0, 1))))]);
        }
      };
    });

  /* ============ scene 5 — transfer bars (Table 4) ============ */
  step("Transfer (Table 4): an example built for one MNIST model fools a different-width net 26.2% of the time and a net trained on the OTHER half of MNIST 5.9% — Gaussian noise: 2.4%.",
    "Table 4: disjoint training sets — amplify the perturbation +40% and error rates climb",
    function (g) {
      TX(g, 60, 126, "Error rate on OTHER models (adversarial examples from a different model's training set)", { "font-size": 14, "font-weight": 700, fill: C.ink });
      var rows = [
        { name: "own model (generator)", v: 100, c: C.teal },
        { name: "diff. width, same data", v: 26.2, c: C.blue },
        { name: "amplified +40%, disjoint", v: 43, c: C.purple },
        { name: "disjoint training half", v: 5.9, c: C.orange },
        { name: "Gaussian noise σ=0.06", v: 2.4, c: C.grey }
      ];
      var bars = [], i, y = 155;
      for (i = 0; i < rows.length; i++) {
        TX(g, 60, y + 18, rows[i].name, { "font-size": 14, fill: C.sub });
        bars.push({
          r: S("rect", { x: 300, y: y, width: 0, height: 26, rx: 5, fill: rows[i].c }, g),
          v: TX(g, 310, y + 19, "", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 })
        });
        y += 44;
      }
      var note = TX(g, 60, 400, "Same-scale random noise does nothing — the DIRECTION of the perturbation carries the fragility.", { "font-size": 15, fill: C.orange, opacity: 0 });
      return {
        update: function (t) {
          for (var k = 0; k < bars.length; k++) {
            var f = ease(clamp(t * 2.6 - k * 0.3, 0, 1));
            bars[k].r.setAttribute("width", rows[k].v / 100 * 560 * f);
            bars[k].v.setAttribute("opacity", f);
            bars[k].v.textContent = (rows[k].v * f).toFixed(1) + "%";
            bars[k].v.setAttribute("x", 310 + rows[k].v / 100 * 560 * f);
          }
          note.setAttribute("opacity", clamp(t * 2.6 - 1.6, 0, 1));
        }
      };
    });

  /* ============ scene 6 — spectral bounds (Table 5) ============ */
  step("Where does the instability come from? Per-layer upper Lipschitz bounds: every AlexNet layer amplifies by up to Lₖ, and the whole network by Π Lₖ — the first conv already reaches 2.75.",
    "Table 5: small per-layer bounds GUARANTEE robustness — a recipe for regularization",
    function (g) {
      TX(g, 60, 126, "AlexNet — upper Lipschitz bound per layer (ReLU: ‖Wₖ‖, convs via Parseval)", { "font-size": 14, "font-weight": 700, fill: C.ink });
      var vals = [2.75, 10, 7, 7.5, 11, 3.12, 4, 4];
      var labs = ["Conv.1", "Conv.2", "Conv.3", "Conv.4", "Conv.5", "FC.1", "FC.2", "FC.3"];
      var bars = [], i;
      for (i = 0; i < vals.length; i++) {
        var x = 80 + i * 105, h = vals[i] / 11 * 210;
        bars.push({
          r: S("rect", { x: x, y: 380, width: 60, height: 0, rx: 4, fill: vals[i] >= 10 ? C.red : vals[i] >= 7 ? C.orange : C.blue }, g),
          v: TX(g, x + 30, 372, "", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 })
        });
        TX(g, x + 30, 402, labs[i], { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      }
      var note = TX(g, 60, 452, "L = Πₖ Lₖ — amplification multiplies along the chain.", { "font-size": 15, fill: C.orange, opacity: 0 });
      return {
        update: function (t) {
          for (var k = 0; k < bars.length; k++) {
            var f = ease(clamp(t * 3 - k * 0.25, 0, 1));
            bars[k].r.setAttribute("height", vals[k] / 11 * 210 * f);
            bars[k].r.setAttribute("y", 380 - vals[k] / 11 * 210 * f);
            bars[k].v.setAttribute("opacity", f);
            bars[k].v.textContent = (vals[k] * f).toFixed(2).replace(/\.?0+$/, "");
            bars[k].v.setAttribute("y", 372 - vals[k] / 11 * 210 * f);
          }
          note.setAttribute("opacity", clamp(t * 3 - 2, 0, 1));
        }
      };
    });

  /* ============ scene 7 — headline scorecard ============ */
  step("Headline (Tables 2 & 4): 100% on its own model, 26.2% on a different-width net sharing the data, 5.9% on a net that never saw the training half — and a first defense: adversarial pools push test error below 1.2%.",
    "ICLR 2024 Test of Time (runner-up): direction, not magnitude, is the vulnerability",
    function (g) {
      TX(g, 60, 130, "Intriguing properties — the scorecard:", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var rows = [
        { k: "fools own model", v: "100%", c: C.teal },
        { k: "fools diff. width, same data", v: "26.2%", c: C.blue },
        { k: "fools disjoint training half", v: "5.9%", c: C.orange },
        { k: "Gaussian noise σ=0.06 control", v: "2.2–2.6%", c: C.grey },
        { k: "defense: adversarial training pools", v: "< 1.2% err (vs 1.6%)", c: C.purple }
      ];
      var i, y = 168;
      for (i = 0; i < rows.length; i++) {
        TX(g, 60, y, rows[i].k, { "font-size": 15, fill: C.sub });
        TX(g, 560, y, rows[i].v, { "font-size": 16, "font-weight": 800, fill: rows[i].c });
        S("line", { x1: 60, y1: y + 10, x2: 900, y2: y + 10, stroke: C.line, "stroke-width": 1 }, g);
        y += 38;
      }
      var note = TX(g, 60, 380, "Semantics live in activation space; fragility lives in the learning problem — not in any one network.", { "font-size": 14, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "own model (%)" },
        { x: 480, c: C.blue, label: "diff. width, same data (%)" },
        { x: 780, c: C.orange, label: "disjoint training half (%)" }
      ]);
      return {
        update: function (t) {
          note.setAttribute("opacity", clamp(t * 2.2 - 1.2, 0, 1));
          ctr.set([(100 * ease(clamp(t * 2.2, 0, 1))).toFixed(0), (26.2 * ease(clamp(t * 2.2 - 0.4, 0, 1))).toFixed(1), (5.9 * ease(clamp(t * 2.2 - 0.8, 0, 1))).toFixed(1)]);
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
    TX(svg, 40, 54, "Intriguing properties of neural networks", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Szegedy et al., ICLR 2014 — adversarial examples and the myth of meaningful units", { "font-size": 17, fill: C.sub });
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