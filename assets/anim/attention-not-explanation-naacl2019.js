// Attention is not Explanation - PaperAward explainer animation
// Engine shared with yolov12-arxiv2025.js; scenes describe Jain & Wallace (NAACL 2019).
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  // ---- Scene 1: the Fig-1 example ----
  step("A negative review, one attention map: the model highlights 'waste' and scores 0.01 - sold as an explanation.",
    "One review, one heat map: 'waste' lights up - presented as the explanation.", function (g) {
      var title = TX(g, 40, 128, "1. The claim: attention = explanation?", { "font-size": 20, "font-weight": 700, fill: C.ink, opacity: 0 });
      var sub = TX(g, 40, 158, "Figure 1: the model puts its highest attention on 'waste' in a negative review", { "font-size": 15, fill: C.sub, opacity: 0 });
      var toks = ["this", "movie", "was", "a", "waste", "of", "myself"];
      var heats = [10, 16, 12, 8, 55, 11, 13];
      var tokGs = [], bars = [];
      for (var i = 0; i < toks.length; i++) {
        var tg = S("g", { opacity: 0 }, g);
        var hot = toks[i] === "waste";
        S("rect", { x: 60 + i * 122, y: 200, width: 108, height: 44, rx: 8, fill: hot ? "#3a2410" : "#151d26", stroke: hot ? C.orange : C.line, "stroke-width": hot ? 2 : 1 }, tg);
        TX(tg, 60 + i * 122 + 54, 228, toks[i], { "font-size": 16, "text-anchor": "middle", fill: hot ? C.orange : C.ink, "font-weight": hot ? 700 : 400 });
        tokGs.push(tg);
        var bh = heats[i];
        bars.push(S("rect", { x: 60 + i * 122 + 44, y: 330, width: 20, height: 0, rx: 3, fill: hot ? C.orange : "#33404e" }, g));
        bars[bars.length - 1]._h = bh;
      }
      var lab = TX(g, 60, 358, "attention heat per token", { "font-size": 13, fill: C.dim, opacity: 0 });
      var p1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 380, width: 380, height: 90, rx: 10, fill: "#131a22", stroke: C.line }, p1);
      TX(p1, 85, 410, "Prediction on this review", { "font-size": 14, fill: C.sub });
      TX(p1, 85, 445, "y-hat = 0.01  (negative)", { "font-size": 22, "font-weight": 700, fill: C.ink });
      var p2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 520, y: 380, width: 380, height: 90, rx: 10, fill: "#131a22", stroke: C.line }, p2);
      TX(p2, 545, 410, "Attention vs gradient importance", { "font-size": 14, fill: C.sub });
      TX(p2, 545, 445, "tau_g = 0.29  - weak", { "font-size": 22, "font-weight": 700, fill: C.orange });
      return { update: function (t) {
        title.setAttribute("opacity", ease(clamp(t * 2, 0, 1)));
        sub.setAttribute("opacity", ease(clamp(t * 2 - 0.1, 0, 1)));
        for (var i = 0; i < tokGs.length; i++) tokGs[i].setAttribute("opacity", ease(clamp(t * 2 - i * 0.05, 0, 1)));
        var e3 = ease(clamp(t * 1.6 - 0.5, 0, 1));
        for (var j = 0; j < bars.length; j++) {
          bars[j].setAttribute("height", bars[j]._h * e3);
          bars[j].setAttribute("y", 330 - bars[j]._h * e3);
        }
        var e4 = ease(clamp(t * 1.8 - 0.7, 0, 1));
        p1.setAttribute("opacity", e4); p2.setAttribute("opacity", e4); lab.setAttribute("opacity", e4);
      } };
    });

  // ---- Scene 2: two properties ----
  step("If attention explains, it must track importance AND cause the prediction. Two probes test both.",
    "Faithfulness means two things: track importance, and cause the prediction.", function (g) {
      var title = TX(g, 40, 128, "2. What would make attention faithful?", { "font-size": 20, "font-weight": 700, fill: C.ink, opacity: 0 });
      var sub = TX(g, 40, 158, "A faithful explanation has to do both jobs at once", { "font-size": 15, fill: C.sub, opacity: 0 });
      var cA = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 195, width: 400, height: 260, rx: 12, fill: "#131a22", stroke: C.teal, "stroke-width": 1.5 }, cA);
      TX(cA, 85, 235, "PROBE 1 - Track importance", { "font-size": 18, "font-weight": 700, fill: C.teal });
      var la = ["alpha must rank tokens by how much", "each one drives the prediction.", "", "Measured against:", "  - input gradients (graph cut", "     at the attention module)", "  - leave-one-out erasure", "Scored with Kendall tau."];
      for (var i = 0; i < la.length; i++) TX(cA, 85, 270 + i * 24, la[i], { "font-size": 15, fill: i === 3 ? C.sub : C.ink });
      var cB = S("g", { opacity: 0 }, g);
      S("rect", { x: 500, y: 195, width: 400, height: 260, rx: 12, fill: "#131a22", stroke: C.orange, "stroke-width": 1.5 }, cB);
      TX(cB, 525, 235, "PROBE 2 - Cause the answer", { "font-size": 18, "font-weight": 700, fill: C.orange });
      var lb = ["if you change alpha, the model", "output must change - otherwise", "the map explains nothing.", "", "Tested with:", "  - random permutations", "  - adversarially rewritten", "     attention weights."];
      for (var j = 0; j < lb.length; j++) TX(cB, 525, 270 + j * 24, lb[j], { "font-size": 15, fill: j === 4 ? C.sub : C.ink });
      return { update: function (t) {
        title.setAttribute("opacity", ease(clamp(t * 2, 0, 1)));
        sub.setAttribute("opacity", ease(clamp(t * 2 - 0.1, 0, 1)));
        cA.setAttribute("opacity", ease(clamp(t * 1.8 - 0.3, 0, 1)));
        cB.setAttribute("opacity", ease(clamp(t * 1.8 - 0.5, 0, 1)));
      } };
    });

  // ---- Scene 3: gradient probe pipeline ----
  step("Gradient probe: freeze attention, measure how much each token matters, compare rankings with Kendall tau.",
    "Gradient stops at the attention module; weights are frozen while importance is measured.", function (g) {
      var title = TX(g, 40, 128, "3. Probe 1: gradient importance, cut at attention", { "font-size": 20, "font-weight": 700, fill: C.ink, opacity: 0 });
      var sub = TX(g, 40, 158, "Algorithm 1: disconnect the computation graph so gradients cannot flow through attention", { "font-size": 15, fill: C.sub, opacity: 0 });
      var boxes = [["x (input)", 70, 140], ["Encoder", 270, 140], ["Attention  a-hat", 470, 180], ["Prediction  y-hat", 710, 170]];
      var bg = S("g", { opacity: 0 }, g);
      for (var i = 0; i < boxes.length; i++) {
        var b = boxes[i];
        S("rect", { x: b[1], y: 205, width: b[2], height: 54, rx: 10, fill: i === 2 ? "#3a2410" : "#151d26", stroke: i === 2 ? C.orange : C.line, "stroke-width": i === 2 ? 2 : 1 }, bg);
        TX(bg, b[1] + b[2] / 2, 238, b[0], { "font-size": 16, "text-anchor": "middle", fill: i === 2 ? C.orange : C.ink });
        if (i < 3) {
          var x1 = b[1] + b[2], x2 = boxes[i + 1][1];
          S("line", { x1: x1 + 4, y1: 232, x2: x2 - 10, y2: 232, stroke: C.dim, "stroke-width": 2 }, bg);
          S("path", { d: "M " + (x2 - 10) + " 226 L " + (x2 - 2) + " 232 L " + (x2 - 10) + " 238 Z", fill: C.dim }, bg);
        }
      }
      var cut = S("g", { opacity: 0 }, g);
      S("line", { x1: 560, y1: 190, x2: 560, y2: 275, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 5" }, cut);
      TX(cut, 560, 300, "gradient frozen here", { "font-size": 14, "text-anchor": "middle", fill: C.red, "font-weight": 700 });
      var eqs = S("g", { opacity: 0 }, g);
      TX(eqs, 70, 355, "g_t  =  | SUM over w of  1[x_tw = 1] * d y-hat / d x_tw |", { "font-size": 17, fill: C.ink });
      TX(eqs, 70, 390, "tau_g  =  Kendall-tau ( alpha, g )   per instance", { "font-size": 17, fill: C.ink });
      TX(eqs, 70, 425, "delta-y_t = TVD( y-hat(x-t), y-hat(x) ),   tau_loo = Kendall-tau ( alpha, delta-y )", { "font-size": 17, fill: C.ink });
      var note = TX(g, 70, 465, "importance = how much the prediction changes when a token is removed", { "font-size": 14, fill: C.sub, opacity: 0 });
      return { update: function (t) {
        title.setAttribute("opacity", ease(clamp(t * 2, 0, 1)));
        sub.setAttribute("opacity", ease(clamp(t * 2 - 0.1, 0, 1)));
        bg.setAttribute("opacity", ease(clamp(t * 1.8 - 0.2, 0, 1)));
        cut.setAttribute("opacity", ease(clamp(t * 1.6 - 0.55, 0, 1)));
        eqs.setAttribute("opacity", ease(clamp(t * 1.75 - 0.7, 0, 1)));
        note.setAttribute("opacity", ease(clamp(t * 2 - 0.9, 0, 1)));
      } };
    });

  // ---- Scene 4: correlation results ----
  step("Kendall tau between attention and gradient importance: recurrent models stay weak, feed-forward encoders are far higher.",
    "tau_g ranges 0.08-0.47 for BiLSTM but 0.48-0.84 for the average encoder.", function (g) {
      var title = TX(g, 40, 128, "4. Recurrent attention barely correlates", { "font-size": 20, "font-weight": 700, fill: C.ink, opacity: 0 });
      var sub = TX(g, 40, 158, "Range of mean tau_g across datasets (Table 2 / Figure 4)", { "font-size": 15, fill: C.sub, opacity: 0 });
      function xof(v) { return 160 + v * 700; }
      var ax = S("g", { opacity: 0 }, g);
      S("line", { x1: 160, y1: 400, x2: 860, y2: 400, stroke: C.line, "stroke-width": 1.5 }, ax);
      var ticks = [0, 0.25, 0.5, 0.75, 1];
      for (var i = 0; i < ticks.length; i++) {
        S("line", { x1: xof(ticks[i]), y1: 396, x2: xof(ticks[i]), y2: 404, stroke: C.dim }, ax);
        TX(ax, xof(ticks[i]), 426, String(ticks[i]), { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      }
      var r1 = S("g", { opacity: 0 }, g);
      TX(r1, 60, 268, "BiLSTM", { "font-size": 15, "font-weight": 700, fill: C.red });
      TX(r1, 60, 288, "(recurrent)", { "font-size": 13, fill: C.dim });
      var bar1 = S("rect", { x: xof(0.08), y: 250, width: 0, height: 26, rx: 4, fill: C.red }, r1);
      var l1a = TX(r1, xof(0.08) - 8, 268, "0.08", { "font-size": 15, "text-anchor": "end", fill: C.ink });
      var l1b = TX(r1, xof(0.47) + 8, 268, "0.47", { "font-size": 15, fill: C.ink });
      var r2 = S("g", { opacity: 0 }, g);
      TX(r2, 60, 348, "Average", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(r2, 60, 368, "(feed-forward)", { "font-size": 13, fill: C.dim });
      var bar2 = S("rect", { x: xof(0.48), y: 330, width: 0, height: 26, rx: 4, fill: C.teal }, r2);
      var l2a = TX(r2, xof(0.48) - 8, 348, "0.48", { "font-size": 15, "text-anchor": "end", fill: C.ink });
      var l2b = TX(r2, xof(0.84) + 8, 348, "0.84", { "font-size": 15, fill: C.ink });
      var note = TX(g, 60, 468, "The average encoder scores +0.375 mean tau higher (Figure 5). 20News: tau_g as low as 0.08.", { "font-size": 14, fill: C.sub, opacity: 0 });
      return { update: function (t) {
        title.setAttribute("opacity", ease(clamp(t * 2, 0, 1)));
        sub.setAttribute("opacity", ease(clamp(t * 2 - 0.1, 0, 1)));
        ax.setAttribute("opacity", ease(clamp(t * 2 - 0.15, 0, 1)));
        r1.setAttribute("opacity", ease(clamp(t * 1.7 - 0.3, 0, 1)));
        var w1 = (xof(0.47) - xof(0.08)) * ease(clamp(t * 1.7 - 0.35, 0, 1));
        bar1.setAttribute("width", w1);
        l1a.setAttribute("opacity", ease(clamp(t * 1.7 - 0.4, 0, 1)));
        l1b.setAttribute("opacity", ease(clamp(t * 1.7 - 0.7, 0, 1)));
        r2.setAttribute("opacity", ease(clamp(t * 1.7 - 0.55, 0, 1)));
        var w2 = (xof(0.84) - xof(0.48)) * ease(clamp(t * 1.7 - 0.6, 0, 1));
        bar2.setAttribute("width", w2);
        l2a.setAttribute("opacity", ease(clamp(t * 1.7 - 0.65, 0, 1)));
        l2b.setAttribute("opacity", ease(clamp(t * 1.95 - 0.9, 0, 1)));
        note.setAttribute("opacity", ease(clamp(t * 2.05 - 1.0, 0, 1)));
      } };
    });

  // ---- Scene 5: permutation probe ----
  step("Permute the attention 100 times per instance: encoder states untouched, prediction barely moves - median change 0.006.",
    "100 permutations per instance: median output change 0.006 despite large attention weights.", function (g) {
      var title = TX(g, 40, 128, "5. Probe 2a: permute the attention", { "font-size": 20, "font-weight": 700, fill: C.ink, opacity: 0 });
      var sub = TX(g, 40, 158, "Randomly reshuffle alpha among tokens - the encoder is never re-run", { "font-size": 15, fill: C.sub, opacity: 0 });
      var toks = ["this", "movie", "was", "a", "waste", "of", "myself"];
      var tokGs = [];
      for (var i = 0; i < toks.length; i++) {
        var tg = S("g", { opacity: 0 }, g);
        var hot = toks[i] === "waste";
        S("rect", { x: 60 + i * 122, y: 190, width: 108, height: 40, rx: 8, fill: hot ? "#3a2410" : "#151d26", stroke: hot ? C.orange : C.line, "stroke-width": hot ? 2 : 1 }, tg);
        TX(tg, 60 + i * 122 + 54, 216, toks[i], { "font-size": 15, "text-anchor": "middle", fill: hot ? C.orange : C.ink, "font-weight": hot ? 700 : 400 });
        tokGs.push(tg);
      }
      var arcs = S("g", { opacity: 0 }, g);
      S("path", { d: "M 602 238 Q 724 296 846 238", fill: "none", stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, arcs);
      S("path", { d: "M 852 240 L 846 230 L 838 240 Z", fill: C.orange }, arcs);
      S("path", { d: "M 846 246 Q 724 318 602 246", fill: "none", stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, arcs);
      S("path", { d: "M 596 244 L 602 254 L 610 244 Z", fill: C.orange }, arcs);
      TX(arcs, 724, 292, "weights swapped", { "font-size": 13, "text-anchor": "middle", fill: C.orange });
      var p1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 330, width: 400, height: 110, rx: 10, fill: "#131a22", stroke: C.line }, p1);
      TX(p1, 85, 362, "What stays fixed", { "font-size": 14, fill: C.sub });
      TX(p1, 85, 396, "Encoder states h - untouched", { "font-size": 18, "font-weight": 700, fill: C.ink });
      var p2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 500, y: 330, width: 400, height: 110, rx: 10, fill: "#131a22", stroke: C.line }, p2);
      TX(p2, 525, 362, "What the output does", { "font-size": 14, fill: C.sub });
      TX(p2, 525, 396, "median |delta y-hat| = 0.006", { "font-size": 21, "font-weight": 700, fill: C.orange });
      var note = TX(g, 60, 470, "Large attention on a token no longer means that token matters.", { "font-size": 14, fill: C.sub, opacity: 0 });
      return { update: function (t) {
        title.setAttribute("opacity", ease(clamp(t * 2, 0, 1)));
        sub.setAttribute("opacity", ease(clamp(t * 2 - 0.1, 0, 1)));
        for (var i = 0; i < tokGs.length; i++) tokGs[i].setAttribute("opacity", ease(clamp(t * 2 - i * 0.05, 0, 1)));
        arcs.setAttribute("opacity", ease(clamp(t * 1.7 - 0.45, 0, 1)));
        var e2 = ease(clamp(t * 1.8 - 0.6, 0, 1));
        p1.setAttribute("opacity", e2); p2.setAttribute("opacity", e2);
        note.setAttribute("opacity", ease(clamp(t * 2 - 0.9, 0, 1)));
      } };
    });

  // ---- Scene 6: adversarial attention ----
  step("An optimizer rewrites attention to highlight 'myself' and 'was' while the prediction stays almost fixed.",
    "Attention rewritten by an optimizer (λ = 500): same prediction, JSD near the ln 2 ceiling.", function (g) {
      var title = TX(g, 40, 128, "6. Probe 2b: adversarial attention", { "font-size": 20, "font-weight": 700, fill: C.ink, opacity: 0 });
      var sub = TX(g, 40, 158, "Pick the attention weights that keep y-hat fixed but look different", { "font-size": 15, fill: C.sub, opacity: 0 });
      var toks = ["this", "movie", "was", "a", "waste", "of", "myself"];
      function strip(x0, hotSet, lbl, lblFill) {
        var sg = S("g", { opacity: 0 }, g);
        TX(sg, x0 + 194, 188, lbl, { "font-size": 15, "text-anchor": "middle", "font-weight": 700, fill: lblFill });
        for (var i = 0; i < 7; i++) {
          var hot = hotSet.indexOf(i) >= 0;
          S("rect", { x: x0 + i * 56, y: 205, width: 52, height: 48, rx: 6, fill: hot ? "#3a2410" : "#151d26", stroke: hot ? C.orange : C.line, "stroke-width": hot ? 2 : 1 }, sg);
          TX(sg, x0 + i * 56 + 26, 272, toks[i], { "font-size": 11, "text-anchor": "middle", fill: hot ? C.orange : C.dim });
        }
        return sg;
      }
      var sL = strip(60, [4], "Original attention", C.sub);
      var sR = strip(510, [2, 6], "Adversarial attention", C.orange);
      var yL = TX(g, 254, 302, "y-hat = 0.01", { "font-size": 16, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      var yR = TX(g, 704, 302, "y-hat = 0.01 (within ε)", { "font-size": 16, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      var pan = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 330, width: 840, height: 110, rx: 10, fill: "#131a22", stroke: C.line }, pan);
      TX(pan, 85, 368, "Prediction constrained: TVD ≤ ε (0.01 classification, 0.05 QA), penalty λ = 500", { "font-size": 15, fill: C.ink });
      TX(pan, 85, 404, "Yet the maps differ hugely:  JSD ≈ 0.69 - the maximum possible value", { "font-size": 16, "font-weight": 700, fill: C.orange });
      return { update: function (t) {
        title.setAttribute("opacity", ease(clamp(t * 2, 0, 1)));
        sub.setAttribute("opacity", ease(clamp(t * 2 - 0.1, 0, 1)));
        sL.setAttribute("opacity", ease(clamp(t * 1.9 - 0.2, 0, 1)));
        sR.setAttribute("opacity", ease(clamp(t * 1.9 - 0.45, 0, 1)));
        var e2 = ease(clamp(t * 1.9 - 0.6, 0, 1));
        yL.setAttribute("opacity", e2); yR.setAttribute("opacity", e2);
        pan.setAttribute("opacity", ease(clamp(t * 2 - 0.8, 0, 1)));
      } };
    });

  // ---- Scene 7: verdict ----
  step("Verdict: attention weights fail both probes - most of all in recurrent models. Do not cite them as explanations.",
    "Verdict: do not cite attention weights as explanations - especially not recurrent ones.", function (g) {
      var title = TX(g, 40, 128, "7. Verdict: attention is not an explanation", { "font-size": 20, "font-weight": 700, fill: C.ink, opacity: 0 });
      var sub = TX(g, 40, 158, "Faithfulness = track importance + cause the answer; attention does neither", { "font-size": 15, fill: C.sub, opacity: 0 });
      var rows = [
        [C.red, "Recurrent models fail worst: τ_g 0.08-0.47, answers survive any rewrite."],
        [C.teal, "Feed-forward encoders fare better: τ_g 0.48-0.84, +0.375 mean τ."],
        [C.orange, "The architecture - not the weights themselves - is what to fix."]
      ];
      var rGs = [];
      for (var i = 0; i < rows.length; i++) {
        var rg = S("g", { opacity: 0 }, g);
        S("circle", { cx: 80, cy: 222 + i * 70 - 6, r: 7, fill: rows[i][0] }, rg);
        TX(rg, 105, 222 + i * 70, rows[i][1], { "font-size": 18, fill: C.ink });
        rGs.push(rg);
      }
      var ban = S("g", { opacity: 0 }, g);
      S("rect", { x: 140, y: 420, width: 680, height: 56, rx: 12, fill: "#1a2430", stroke: C.teal, "stroke-width": 2 }, ban);
      TX(ban, 480, 456, "Do not cite attention as an explanation.", { "font-size": 22, "font-weight": 800, "text-anchor": "middle", fill: C.ink });
      return { update: function (t) {
        title.setAttribute("opacity", ease(clamp(t * 2, 0, 1)));
        sub.setAttribute("opacity", ease(clamp(t * 2 - 0.1, 0, 1)));
        for (var i = 0; i < rGs.length; i++) rGs[i].setAttribute("opacity", ease(clamp(t * 1.9 - 0.25 * i - 0.2, 0, 1)));
        ban.setAttribute("opacity", ease(clamp(t * 2 - 0.9, 0, 1)));
      } };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.padding = "14px 16px 12px";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
  TX(svg, 40, 54, "Attention is not Explanation", { "font-size": 33, "font-weight": 800, fill: C.ink });
  TX(svg, 40, 84, "Jain & Wallace (NAACL 2019) - attention barely tracks importance and never drives the answer", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { st: st, g: grp, api: st.build(grp) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl button{min-height:44px}" +
      ".pwa-nav{background:#3b82f6;color:#fff;border:0;border-radius:8px;padding:8px 14px;font-size:15px;cursor:pointer}" +
      ".pwa-play{background:#2dd4bf;color:#0e1217;border:0;border-radius:8px;padding:8px 14px;font-size:15px;font-weight:700;cursor:pointer}";
    document.head.appendChild(style);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap";
    var prevB = document.createElement("button"); prevB.className = "pwa-nav"; prevB.textContent = "◀ Prev";
    var playB = document.createElement("button"); playB.className = "pwa-play"; playB.textContent = "Pause";
    var nextB = document.createElement("button"); nextB.className = "pwa-nav"; nextB.textContent = "Next ▶";
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;line-height:1.35";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim;
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(capTx); ctl.appendChild(indTx);
    root.appendChild(ctl);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    var q = new URLSearchParams(window.location.search);
    var qStep = parseInt(q.get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].st.footer;
      capTx.textContent = scenes[idx].st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      playB.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    prevB.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = null; };
    nextB.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = null; };
    playB.onclick = function () { playing = !playing; last = null; };
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      if (style.parentNode) style.parentNode.removeChild(style);
    };
    render();
    raf = requestAnimationFrame(tick);
  }
  window.PaperAnim = { mount: mount };
})();
