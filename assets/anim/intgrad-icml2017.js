/* PaperAward animation — Axiomatic Attribution for Deep Networks (ICML 2017),
   id: intgrad-icml2017.  Engine: vanilla JS + inline SVG, 6 scenes. */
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
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    var col2 = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var bx = x2 - 12 * ux, by = y2 - 12 * uy;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col2, "stroke-width": 2 }, ag);
    var px = -uy, py = ux;
    S("path", { d: "M " + x2 + " " + y2 + " L " + (bx + 5 * px) + " " + (by + 5 * py) + " L " + (bx - 5 * px) + " " + (by - 5 * py) + " Z", fill: col2 }, ag);
    return ag;
  }

  /* Scene 1 — the attribution question: baseline vs input, split the gap */
  step("Given one prediction, attribution asks: how much did each input feature contribute, relative to a baseline that represents absence of signal?",
    "Def. 1: attribution of feature i — one number per feature; baseline = absence of signal (black image).",
    function (g) {
      TX(g, 40, 128, "One prediction moved — who gets the credit?", { "font-size": 20, "font-weight": 700, fill: C.ink });
      /* baseline card: black image */
      var cards = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 160, width: 160, height: 120, rx: 6, fill: "#0a0d11", stroke: C.line, "stroke-width": 1.5 }, cards);
      S("rect", { x: 280, y: 160, width: 160, height: 120, rx: 6, fill: "#12161c", stroke: C.line, "stroke-width": 1.5 }, cards);
      var blob = [[320, 196, 34, 22, C.teal], [358, 186, 26, 32, C.orange], [330, 228, 42, 18, C.blue],
        [382, 212, 24, 28, C.purple], [298, 240, 26, 16, C.teal], [366, 246, 30, 12, C.orange]];
      for (var bi = 0; bi < blob.length; bi++) {
        S("rect", { x: blob[bi][0], y: blob[bi][1], width: blob[bi][2], height: blob[bi][3], rx: 3, fill: blob[bi][4], opacity: 0.85 }, cards);
      }
      var labs = S("g", { opacity: 0 }, g);
      TX(labs, 60, 308, "baseline x′ — black image", { "font-size": 14, fill: C.sub });
      TX(labs, 280, 308, "input x — the picture", { "font-size": 14, fill: C.sub });
      arrow(g, 140, 322, 140, 350, C.dim);
      arrow(g, 360, 322, 360, 350, C.dim);
      TX(g, 140, 382, "F(x′) ≈ 0.00", { "font-size": 20, fill: C.dim, "text-anchor": "middle" });
      var score2 = TX(g, 360, 382, "0.00", { "font-size": 20, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      /* right column: the delta and its split */
      var dlt = S("g", { opacity: 0 }, g);
      TX(dlt, 540, 184, "The prediction moved by", { "font-size": 16, fill: C.sub });
      TX(dlt, 540, 218, "Δ = F(x) − F(x′) = +0.93", { "font-size": 22, "font-weight": 700, fill: C.ink });
      TX(dlt, 540, 306, "one attribution per feature: a₁, …, aₙ", { "font-size": 14, fill: C.sub });
      var segW = [108, 65, 50, 36, 32, 29, 22, 18];
      var segCols = [C.teal, C.orange, C.blue, C.purple, C.teal, C.orange, C.blue, C.purple];
      var segs = [], sx = 540;
      for (var si = 0; si < segW.length; si++) {
        segs.push(S("rect", { x: sx, y: 244, width: 0, height: 26, rx: 3, fill: segCols[si], opacity: 0.9 }, g));
        sx += segW[si];
      }
      var note = TX(g, 60, 440, "the question every 'explain this prediction' tool must answer", { "font-size": 14, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          cards.setAttribute("opacity", ease(clamp(t / 0.15, 0, 1)));
          labs.setAttribute("opacity", ease(clamp((t - 0.1) / 0.15, 0, 1)));
          score2.textContent = "F(x) = " + (0.93 * ease(clamp((t - 0.3) / 0.3, 0, 1))).toFixed(2);
          dlt.setAttribute("opacity", ease(clamp((t - 0.55) / 0.15, 0, 1)));
          for (var i = 0; i < segs.length; i++) {
            var u = ease(clamp((t - 0.6 - i * 0.035) / 0.12, 0, 1));
            segs[i].setAttribute("width", segW[i] * u);
          }
          note.setAttribute("opacity", ease(clamp((t - 0.85) / 0.15, 0, 1)));
        }
      };
    });

  /* Scene 2 — gradients fail sensitivity: f(x) = 1 - ReLU(1 - x) */
  step("Sensitivity(a): if input and baseline differ in one feature and the prediction changes, that feature must receive a nonzero attribution.",
    "Section 2: f(x) = 1 − ReLU(1 − x) is flat at x = 2 — saliency maps and guided backprop miss it.",
    function (g) {
      TX(g, 40, 128, "A gradient at the input can miss the whole story", { "font-size": 20, "font-weight": 700, fill: C.ink });
      /* axes: x in [0, 2.5] -> 120..780, y in [0, 1.15] -> 420..180 */
      S("line", { x1: 120, y1: 420, x2: 800, y2: 420, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 120, y1: 420, x2: 120, y2: 170, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 786, 448, "x", { "font-size": 14, fill: C.dim });
      TX(g, 92, 178, "f(x)", { "font-size": 14, fill: C.dim });
      TX(g, 384, 444, "1", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 648, 444, "2", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 108, 218, "1", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      var curve = S("path", { d: "M 120 420 L 384 212 L 780 212", fill: "none", stroke: C.teal, "stroke-width": 3, "stroke-dasharray": 735, "stroke-dashoffset": 735 }, g);
      var base = S("g", { opacity: 0 }, g);
      S("circle", { cx: 120, cy: 420, r: 5, fill: C.orange }, base);
      TX(base, 136, 452, "x′ = 0, f = 0", { "font-size": 13, fill: C.orange });
      var leftNote = S("g", { opacity: 0 }, g);
      TX(leftNote, 420, 300, "the prediction moved +1", { "font-size": 15, fill: C.ink });
      TX(leftNote, 420, 328, "but the local slope says: 0", { "font-size": 14, fill: C.sub });
      var inp = S("g", { opacity: 0 }, g);
      S("line", { x1: 648, y1: 212, x2: 648, y2: 420, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "4 4" }, inp);
      S("circle", { cx: 648, cy: 212, r: 5, fill: C.red }, inp);
      TX(inp, 600, 190, "x = 2, f = 1", { "font-size": 13, fill: C.ink });
      var red = S("g", { opacity: 0 }, g);
      S("line", { x1: 598, y1: 203, x2: 702, y2: 203, stroke: C.red, "stroke-width": 2.5 }, red);
      TX(red, 560, 172, "∂f/∂x at x = 2 is 0", { "font-size": 15, "font-weight": 700, fill: C.red });
      var verdict = TX(g, 120, 474, "Sensitivity(a) violated: a feature changed the prediction but got zero credit.", { "font-size": 15, fill: C.red, opacity: 0 });
      return {
        update: function (t) {
          curve.setAttribute("stroke-dashoffset", 735 * (1 - ease(clamp((t - 0.05) / 0.45, 0, 1))));
          base.setAttribute("opacity", ease(clamp((t - 0.15) / 0.15, 0, 1)));
          leftNote.setAttribute("opacity", ease(clamp((t - 0.3) / 0.15, 0, 1)));
          inp.setAttribute("opacity", ease(clamp((t - 0.5) / 0.15, 0, 1)));
          red.setAttribute("opacity", ease(clamp((t - 0.65) / 0.15, 0, 1)));
          verdict.setAttribute("opacity", ease(clamp((t - 0.8) / 0.15, 0, 1)));
        }
      };
    });
  /* Scene 3 — implementation invariance: equivalent nets, different attributions */
  step("Implementation invariance: functionally equivalent networks must receive identical attributions — an explanation is about the function, not the code.",
    "Appendix B, Fig. 7: at x₁ = 3, x₂ = 1, DeepLift and LRP break invariance; IG does not.",
    function (g) {
      TX(g, 40, 128, "Two identical functions — two different explanations?", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var cards = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 156, width: 370, height: 108, rx: 8, fill: "#12161c", stroke: C.line, "stroke-width": 1.5 }, cards);
      S("rect", { x: 530, y: 156, width: 370, height: 108, rx: 8, fill: "#12161c", stroke: C.line, "stroke-width": 1.5 }, cards);
      TX(cards, 245, 192, "f(x₁, x₂)", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(cards, 245, 226, "= ReLU( ReLU(x₁) − 1 − ReLU(x₂) )", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(cards, 715, 192, "g(x₁, x₂)", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(cards, 715, 226, "= ReLU( ReLU(x₁ − 1) − ReLU(x₂) )", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var eq = S("g", { opacity: 0 }, g);
      TX(eq, 480, 206, "=", { "font-size": 34, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(eq, 480, 292, "same output for every input", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      /* attribution table at x = (3, 1), baseline (0, 0) */
      TX(g, 80, 348, "method at input (3, 1)", { "font-size": 14, fill: C.dim });
      TX(g, 470, 348, "on network f", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 715, 348, "on network g", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 60, y1: 358, x2: 900, y2: 358, stroke: C.line, "stroke-width": 1 }, g);
      var rows = S("g", { opacity: 0 }, g);
      TX(rows, 80, 394, "Integrated gradients", { "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(rows, 470, 394, "(1.5, −0.5)", { "font-size": 16, fill: C.teal, "text-anchor": "middle" });
      TX(rows, 715, 394, "(1.5, −0.5)", { "font-size": 16, fill: C.teal, "text-anchor": "middle" });
      var okMark = S("g", { opacity: 0 }, g);
      TX(okMark, 838, 394, "same ✓", { "font-size": 15, "font-weight": 700, fill: C.teal });
      var rows2 = S("g", { opacity: 0 }, g);
      TX(rows2, 80, 434, "DeepLift", { "font-size": 16, fill: C.ink });
      TX(rows2, 470, 434, "(1.5, −0.5)", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(rows2, 715, 434, "(2, −1)", { "font-size": 16, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      var badMark = S("g", { opacity: 0 }, g);
      TX(badMark, 838, 434, "different ✗", { "font-size": 15, "font-weight": 700, fill: C.red });
      var rows3 = S("g", { opacity: 0 }, g);
      TX(rows3, 80, 472, "LRP", { "font-size": 16, fill: C.ink });
      TX(rows3, 470, 472, "(1.5, −0.5)", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(rows3, 715, 472, "(2, −1)", { "font-size": 16, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      var badMark2 = S("g", { opacity: 0 }, g);
      TX(badMark2, 838, 472, "different ✗", { "font-size": 15, "font-weight": 700, fill: C.red });
      return {
        update: function (t) {
          cards.setAttribute("opacity", ease(clamp(t / 0.2, 0, 1)));
          eq.setAttribute("opacity", ease(clamp((t - 0.22) / 0.13, 0, 1)));
          rows.setAttribute("opacity", ease(clamp((t - 0.4) / 0.13, 0, 1)));
          okMark.setAttribute("opacity", ease(clamp((t - 0.52) / 0.13, 0, 1)));
          rows2.setAttribute("opacity", ease(clamp((t - 0.62) / 0.13, 0, 1)));
          badMark.setAttribute("opacity", ease(clamp((t - 0.74) / 0.13, 0, 1)));
          rows3.setAttribute("opacity", ease(clamp((t - 0.8) / 0.13, 0, 1)));
          badMark2.setAttribute("opacity", ease(clamp((t - 0.88) / 0.12, 0, 1)));
        }
      };
    });

  /* Scene 4 — path methods: any path works, the straight line is singled out */
  step("Any smooth baseline-to-input path defines a path method; integrated gradients picks the straight line, and symmetry preservation picks it out uniquely among path methods.",
    "Figure 1: three paths between baseline and input — each path corresponds to a different method.",
    function (g) {
      TX(g, 40, 128, "Every path gives a method — the straight line is the symmetry-preserving one", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var dots = S("g", { opacity: 0 }, g);
      S("circle", { cx: 200, cy: 420, r: 6, fill: C.orange }, dots);
      S("circle", { cx: 640, cy: 180, r: 6, fill: C.teal }, dots);
      TX(dots, 118, 452, "baseline (r₁, r₂)", { "font-size": 14, fill: C.orange });
      TX(dots, 656, 176, "input (s₁, s₂)", { "font-size": 14, fill: C.ink });
      var p1 = S("path", { d: "M 200 420 Q 150 180 640 180", fill: "none", stroke: C.dim, "stroke-width": 2.5, "stroke-dasharray": 700, "stroke-dashoffset": 700 }, g);
      var p3 = S("path", { d: "M 200 420 Q 700 440 640 180", fill: "none", stroke: C.dim, "stroke-width": 2.5, "stroke-dasharray": 700, "stroke-dashoffset": 700 }, g);
      var p2 = S("path", { d: "M 200 420 L 640 180", fill: "none", stroke: C.teal, "stroke-width": 3.5, "stroke-dasharray": 500, "stroke-dashoffset": 500 }, g);
      var l1 = TX(g, 168, 290, "P₁", { "font-size": 16, fill: C.dim, opacity: 0 });
      var l3 = TX(g, 690, 330, "P₃", { "font-size": 16, fill: C.dim, opacity: 0 });
      var l2 = S("g", { opacity: 0 }, g);
      TX(l2, 700, 250, "P₂ — straight line", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(l2, 700, 276, "γ(α) = x′ + α(x − x′)", { "font-size": 14, fill: C.sub });
      TX(l2, 700, 302, "IG = ∫₀¹ gradient along γ dα", { "font-size": 14, fill: C.sub });
      var verdict = TX(g, 120, 474, "Prop 2: only path methods satisfy all four axioms · Thm 1: straight line unique (symmetry-preserving)", { "font-size": 14, fill: C.ink, opacity: 0 });
      return {
        update: function (t) {
          dots.setAttribute("opacity", ease(clamp(t / 0.15, 0, 1)));
          p1.setAttribute("stroke-dashoffset", 700 * (1 - ease(clamp((t - 0.15) / 0.2, 0, 1))));
          l1.setAttribute("opacity", ease(clamp((t - 0.3) / 0.08, 0, 1)));
          p3.setAttribute("stroke-dashoffset", 700 * (1 - ease(clamp((t - 0.35) / 0.2, 0, 1))));
          l3.setAttribute("opacity", ease(clamp((t - 0.5) / 0.08, 0, 1)));
          p2.setAttribute("stroke-dashoffset", 500 * (1 - ease(clamp((t - 0.55) / 0.22, 0, 1))));
          l2.setAttribute("opacity", ease(clamp((t - 0.72) / 0.12, 0, 1)));
          verdict.setAttribute("opacity", ease(clamp((t - 0.85) / 0.15, 0, 1)));
        }
      };
    });

  /* Scene 5 — computing IG: Riemann sum + completeness audit */
  step("The integral becomes a Riemann sum of m gradient calls — and completeness gives a built-in audit: the attributions must add up.",
    "Eq. 3: sample m points, average the gradients, scale by x − x′; 20–300 steps stay within 5%.",
    function (g) {
      TX(g, 40, 128, "A Riemann sum — with a built-in audit", { "font-size": 20, "font-weight": 700, fill: C.ink });
      /* baseline -> input path with sample points and gradient arrows */
      var path = S("g", { opacity: 0 }, g);
      S("line", { x1: 140, y1: 220, x2: 800, y2: 220, stroke: C.line, "stroke-width": 2 }, path);
      arrow(g, 140, 220, 812, 220, C.dim);
      S("circle", { cx: 140, cy: 220, r: 6, fill: C.orange }, path);
      S("circle", { cx: 800, cy: 220, r: 6, fill: C.teal }, path);
      TX(path, 96, 196, "x′ baseline", { "font-size": 14, fill: C.orange });
      TX(path, 758, 196, "x input", { "font-size": 14, fill: C.teal });
      var samps = [], arrows = [], klabs = [];
      var hs = [34, 54, 44, 26, 13, 7];
      for (var i = 0; i < 6; i++) {
        var px = 190 + i * 112;
        samps.push(S("circle", { cx: px, cy: 220, r: 4.5, fill: C.blue, opacity: 0 }, g));
        arrows.push(arrow(g, px, 220, px, 220 - hs[i], C.teal));
        arrows[i].setAttribute("opacity", 0);
        klabs.push(TX(g, px, 252, "k=" + (i + 1), { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      var formula = S("g", { opacity: 0 }, g);
      TX(formula, 140, 320, "IGᵢ = (xᵢ − x′ᵢ) × average of ∂F/∂xᵢ over m sample points", { "font-size": 17, fill: C.ink });
      TX(formula, 140, 352, "m = 20 … 300 gradient calls;  more steps,  smaller error", { "font-size": 14, fill: C.sub });
      /* completeness audit */
      var audit = S("g", { opacity: 0 }, g);
      TX(audit, 140, 412, "Prop 1  Completeness:   Σᵢ IGᵢ = F(x) − F(x′)", { "font-size": 18, "font-weight": 700, fill: C.teal });
      TX(audit, 140, 446, "if the attributions do not add up, raise m and try again", { "font-size": 14, fill: C.sub });
      var bars = S("g", { opacity: 0 }, g);
      var bcols = [C.teal, C.orange, C.blue, C.purple];
      var bw = [90, 58, 44, 36, 30];
      var bx = 620;
      for (var bi = 0; bi < bw.length; bi++) {
        S("rect", { x: bx, y: 396, width: bw[bi], height: 22, rx: 3, fill: bcols[bi % 4], opacity: 0.85 }, bars);
        bx += bw[bi] + 4;
      }
      return {
        update: function (t) {
          path.setAttribute("opacity", ease(clamp(t / 0.15, 0, 1)));
          for (var i = 0; i < samps.length; i++) {
            var u = ease(clamp((t - 0.18 - i * 0.07) / 0.08, 0, 1));
            samps[i].setAttribute("opacity", u);
            arrows[i].setAttribute("opacity", u);
            klabs[i].setAttribute("opacity", u);
          }
          formula.setAttribute("opacity", ease(clamp((t - 0.6) / 0.15, 0, 1)));
          audit.setAttribute("opacity", ease(clamp((t - 0.72) / 0.15, 0, 1)));
          bars.setAttribute("opacity", ease(clamp((t - 0.82) / 0.15, 0, 1)));
        }
      };
    });

  /* Scene 6 — headline: five domains */
  step("Five domains, one method: a few hundred gradient calls produce attributions that sum exactly to the prediction gap.",
    "Sundararajan, Taly, Yan (Google) — ICML 2017; examples: github.com/ankurtaly/Attributions",
    function (g) {
      TX(g, 40, 128, "Integrated gradients: exact accounting, 20–300 gradient calls", { "font-size": 22, "font-weight": 800, fill: C.ink });
      var rows = [
        [C.teal, "Images · GoogleNet", "cleaner object features than gradients × image (Fig 2)"],
        [C.red, "Retina · DR grading", "attributions land on the lesions, boundary gets + (Fig 3)"],
        [C.orange, "Questions · CNN", "exposes the spurious 'charles' → yes/no shortcut (Fig 4)"],
        [C.blue, "Translation · GNMT", "'und' → 'and'; highly nonlinear, needs 100–1000 steps (Fig 5)"],
        [C.purple, "Chemistry · W2N2", "bonded atom pairs = 46% of the score; W1N2 atom features not fully convolved (text, Sec. 6.5)"]
      ];
      var gs = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 176 + i * 54;
        var rg = S("g", { opacity: 0 }, g);
        S("circle", { cx: 66, cy: y - 5, r: 6, fill: rows[i][0] }, rg);
        TX(rg, 88, y, rows[i][1], { "font-size": 16, "font-weight": 700, fill: C.ink });
        TX(rg, 330, y, rows[i][2], { "font-size": 15, fill: C.sub });
        gs.push(rg);
      }
      var tail = TX(g, 60, 462, "Prop 2 + Thm 1: path methods are the only axiom-satisfying ones; IG's straight line is unique.", { "font-size": 15, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < gs.length; i++) {
            gs[i].setAttribute("opacity", ease(clamp((t - i * 0.13) / 0.13, 0, 1)));
          }
          tail.setAttribute("opacity", ease(clamp((t - 0.68) / 0.15, 0, 1)));
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Axiomatic Attribution for Deep Networks", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Integrated gradients: average gradients along the straight line from baseline to input — attributions add up.", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stx);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();
