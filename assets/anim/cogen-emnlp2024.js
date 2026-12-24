/* CoGen: one model, two roles, one game — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/cogen-emnlp2024.js"></script>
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
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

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

  step("The setup: a reference game with 10 nearly identical tangram shapes.",
    "KILOGRAM-style game: 10 visually similar shapes, the model plays both roles with a human",
    function (g) {
      /* left: speaker sees only the target */
      TX(g, 210, 132, "SPEAKER role", { "text-anchor": "middle", "font-size": 15, "font-weight": 800, fill: C.teal });
      TX(g, 210, 156, "sees only the target image", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      S("rect", { x: 100, y: 172, width: 220, height: 130, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
      var tgt = S("g", {}, g);
      /* tangram-ish shapes drawn as simple polygons */
      function tang(x, y, sc, fill, stroke) {
        var p = S("g", {}, tgt);
        S("path", { d: "M" + x + " " + y + " l" + 40 * sc + " 0 l" + -20 * sc + " " + 34 * sc + " z", fill: fill, stroke: stroke, "stroke-width": 1 }, p);
        S("rect", { x: x + 6 * sc, y: y + 40 * sc, width: 26 * sc, height: 26 * sc, fill: fill, stroke: stroke, "stroke-width": 1 }, p);
        return p;
      }
      tang(180, 196, 1.4, "rgba(45,212,167,0.35)", C.teal);
      TX(g, 210, 322, "target = shape #7 (toy)", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      /* utterance bubble */
      S("rect", { x: 90, y: 340, width: 240, height: 44, rx: 10, fill: "rgba(45,212,167,0.12)", stroke: C.teal, "stroke-width": 1 }, g);
      TX(g, 210, 360, "\"the tangram with a square head", { "text-anchor": "middle", "font-size": 14, fill: C.ink });
      TX(g, 210, 377, "tilted left\"  (toy utterance)", { "text-anchor": "middle", "font-size": 14, fill: C.ink });
      /* right: listener sees all 10 */
      TX(g, 660, 132, "LISTENER role", { "text-anchor": "middle", "font-size": 15, "font-weight": 800, fill: C.blue });
      TX(g, 660, 156, "sees all 10 + the utterance", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      S("rect", { x: 440, y: 172, width: 440, height: 130, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
      var i;
      for (i = 0; i < 10; i++) {
        var cx = 470 + (i % 5) * 82, cy = 190 + Math.floor(i / 5) * 58;
        var isT = i === 6;
        S("rect", { x: cx, y: cy, width: 60, height: 44, rx: 6, fill: isT ? "rgba(90,167,240,0.35)" : "#1b2430", stroke: isT ? C.blue : C.line, "stroke-width": isT ? 2 : 1 }, g);
        TX(g, cx + 30, cy + 27, "#" + (i + 1), { "text-anchor": "middle", "font-size": 14, fill: isT ? C.blue : C.dim });
      }
      var note = TX(g, 660, 336, "listener must pick #7 from 10 — a random guess scores 10%", { "text-anchor": "middle", "font-size": 15, fill: C.sub, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "shapes in the context" },
        { x: 480, c: C.blue, label: "listener picks 1 of…" },
        { x: 780, c: C.sub, label: "random-guess chance" }
      ]);
      return {
        update: function (t) {
          note.setAttribute("opacity", ease(clamp((t - 0.45) / 0.3, 0, 1)));
          ctr.set(["10", "10", Math.round(10 * ease(clamp((t - 0.5) / 0.3, 0, 1))) + "%"]);
        }
      };
    });

  step("Feedback is just success: a human plays the other role, and the game is won or lost.",
    "binary reward r = +1 (win) or −1 (loss) — no labels needed, thousands of rounds",
    function (g) {
      TX(g, 480, 132, "speaker utters → human listener tries to find the target → the game ends in a win or a loss", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      var boxes = [
        { x: 90, lab: "model speaks" },
        { x: 340, lab: "human listens" },
        { x: 590, lab: "win or loss?" }
      ];
      var i;
      for (i = 0; i < 3; i++) {
        S("rect", { x: boxes[i].x, y: 190, width: 190, height: 64, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
        TX(g, boxes[i].x + 95, 227, boxes[i].lab, { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: C.ink });
      }
      var a1 = arrow(g, 284, 222, 48, C.sub, 2);
      var a2 = arrow(g, 534, 222, 48, C.sub, 2);
      var win = S("g", { opacity: 0 }, g);
      S("rect", { x: 200, y: 300, width: 200, height: 66, rx: 10, fill: "rgba(45,212,167,0.12)", stroke: C.teal, "stroke-width": 1.5 }, win);
      TX(win, 300, 328, "WIN  →  r = +1", { "text-anchor": "middle", "font-size": 18, "font-weight": 800, fill: C.teal });
      TX(win, 300, 352, "utterance gets reinforced", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      var lose = S("g", { opacity: 0 }, g);
      S("rect", { x: 560, y: 300, width: 200, height: 66, rx: 10, fill: "rgba(244,88,122,0.12)", stroke: C.red, "stroke-width": 1.5 }, lose);
      TX(lose, 660, 328, "LOSS  →  r = −1", { "text-anchor": "middle", "font-size": 18, "font-weight": 800, fill: C.red });
      TX(lose, 660, 352, "utterance gets damped", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "win reward" },
        { x: 480, c: C.red, label: "loss reward" },
        { x: 780, c: C.sub, label: "human-labelled examples" }
      ]);
      return {
        update: function (t) {
          a1.grow(ease(clamp((t - 0.1) / 0.2, 0, 1)));
          a2.grow(ease(clamp((t - 0.3) / 0.2, 0, 1)));
          win.setAttribute("opacity", ease(clamp((t - 0.45) / 0.2, 0, 1)));
          lose.setAttribute("opacity", ease(clamp((t - 0.6) / 0.2, 0, 1)));
          ctr.set(["+1", "−1", "0"]);
        }
      };
    });
  step("Coupling #1 — training: one model, two roles, and positive games train both.",
    "REINFORCE: loss = −r·logP(played role); data sharing feeds every +1 game to both roles",
    function (g) {
      TX(g, 480, 128, "the same network plays both roles — so a won game teaches speaking AND listening", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      S("rect", { x: 350, y: 160, width: 260, height: 64, rx: 10, fill: "#131a22", stroke: C.ink, "stroke-width": 1.5 }, g);
      TX(g, 480, 188, "ONE vision-language model", { "text-anchor": "middle", "font-size": 16, "font-weight": 800, fill: C.ink });
      TX(g, 480, 210, "IDEFICS2-8B (both roles inside)", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      var roles = [
        { x: 180, lab: "SPEAKER loss", sub: "−r·logP(utterance | image)", c: C.teal },
        { x: 780, lab: "LISTENER loss", sub: "−r·logP(target | utterance)", c: C.blue }
      ];
      var i;
      for (i = 0; i < 2; i++) {
        var r = roles[i];
        S("rect", { x: r.x - 150, y: 300, width: 300, height: 64, rx: 10, fill: "#131a22", stroke: r.c, "stroke-width": 1.5 }, g);
        TX(g, r.x, 326, r.lab, { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: r.c });
        TX(g, r.x, 350, r.sub, { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      }
      var l1 = S("line", { x1: 410, y1: 226, x2: 220, y2: 298, stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var l2 = S("line", { x1: 550, y1: 226, x2: 740, y2: 298, stroke: C.blue, "stroke-width": 2, opacity: 0 }, g);
      var share = S("g", { opacity: 0 }, g);
      S("line", { x1: 300, y1: 262, x2: 660, y2: 262, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5" }, share);
      S("rect", { x: 400, y: 244, width: 160, height: 34, rx: 8, fill: "#0e1217", stroke: C.orange, "stroke-width": 1.5 }, share);
      TX(share, 480, 266, "+1 game → BOTH", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.orange });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "roles in one model" },
        { x: 480, c: C.orange, label: "positive games shared" },
        { x: 780, c: C.sub, label: "reward signal" }
      ]);
      return {
        update: function (t) {
          l1.setAttribute("opacity", ease(clamp((t - 0.2) / 0.2, 0, 1)));
          l2.setAttribute("opacity", ease(clamp((t - 0.35) / 0.2, 0, 1)));
          share.setAttribute("opacity", ease(clamp((t - 0.55) / 0.25, 0, 1)));
          ctr.set(["2", "yes", "binary ±1"]);
        }
      };
    });

  step("Coupling #2 — inference: listener picks are re-ranked by what the speaker would say.",
    "P(t | I, u) ∝ P_listener(t | I, u)^0.5 · P_speaker(u | I, t)^0.5   (λ_l = 0.5)",
    function (g) {
      TX(g, 480, 126, "toy round: the listener's top pick is #3 — but the speaker's view prefers #7", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      var labs = ["listener P_l", "speaker P_s", "joint (blend)"];
      var cols = [C.blue, C.teal, C.orange];
      var data = [
        [0.30, 0.10, 0.18, 0.06, 0.14, 0.05, 0.04, 0.05, 0.04, 0.04],
        [0.06, 0.08, 0.05, 0.10, 0.05, 0.06, 0.44, 0.06, 0.05, 0.05],
        [0.24, 0.14, 0.20, 0.12, 0.14, 0.10, 0.34, 0.10, 0.08, 0.08]
      ];
      var row, i;
      for (row = 0; row < 3; row++) {
        var y = 160 + row * 80;
        TX(g, 60, y + 14, labs[row], { "font-size": 15, "font-weight": 700, fill: cols[row] });
        for (i = 0; i < 10; i++) {
          var h = data[row][i] * 130;
          S("rect", { x: 250 + i * 62, y: y + 44 - h, width: 44, height: h, rx: 3, fill: cols[row], opacity: 0.75 }, g);
          TX(g, 272 + i * 62, y + 62, "#" + (i + 1), { "text-anchor": "middle", "font-size": 13, fill: C.dim });
        }
      }
      var mark = S("g", { opacity: 0 }, g);
      S("rect", { x: 250 + 2 * 62 - 5, y: 148, width: 54, height: 244, rx: 6, fill: "none", stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, mark);
      var note = TX(g, 60, 402, "blend: #3 leads the listener alone, but #7 wins once the speaker agrees (toy probs)", { "font-size": 15, fill: C.sub, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.sub, label: "λ_l (blend weight)" },
        { x: 480, c: C.orange, label: "geometric mean of 2 roles" },
        { x: 780, c: C.red, label: "pick can change" }
      ]);
      return {
        update: function (t) {
          mark.setAttribute("opacity", ease(clamp((t - 0.55) / 0.25, 0, 1)));
          note.setAttribute("opacity", ease(clamp((t - 0.7) / 0.2, 0, 1)));
          ctr.set(["0.5", "√(P_l·P_s)", ease(clamp((t - 0.55) / 0.25, 0, 1)) > 0.9 ? "yes" : "…"]);
        }
      };
    });
  step("Learning keeps going: new human rounds retrain the same model, and gains compound.",
    "accuracy across rounds of human interaction (Section 6.1, Figure 3 — real numbers)",
    function (g) {
      var px = [200, 480, 760], py = function (v) { return 380 - (v - 30) / 60 * 230; };
      S("line", { x1: 120, y1: 380, x2: 850, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      var xs = ["Round 1", "Middle rounds", "End of study"];
      var i;
      for (i = 0; i < 3; i++) TX(g, px[i], 402, xs[i], { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      var comp = [42.64, 53.31, 72.79], gen = [48.45, 52.00, 78.07];
      var pathC = S("path", { d: "", fill: "none", stroke: C.blue, "stroke-width": 3 }, g);
      var pathG = S("path", { d: "", fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      var dotsC = [], dotsG = [], labs = [];
      for (i = 0; i < 3; i++) {
        dotsC.push(S("circle", { cx: px[i], cy: py(comp[i]), r: 6, fill: C.blue, opacity: 0 }, g));
        dotsG.push(S("circle", { cx: px[i], cy: py(gen[i]), r: 6, fill: C.teal, opacity: 0 }, g));
        labs.push(TX(g, px[i] + 14, py(comp[i]) + 24, comp[i].toFixed(2) + "%", { "font-size": 14, fill: C.blue, opacity: 0 }));
        labs.push(TX(g, px[i] - 14, py(gen[i]) - 12, gen[i].toFixed(2) + "%", { "font-size": 14, fill: C.teal, "text-anchor": "end", opacity: 0 }));
      }
      TX(g, 60, 130, "comprehension", { "font-size": 15, "font-weight": 700, fill: C.blue });
      TX(g, 200, 130, "generation", { "font-size": 15, "font-weight": 700, fill: C.teal });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "comprehension, Round 1" },
        { x: 480, c: C.blue, label: "comprehension, end" },
        { x: 780, c: C.teal, label: "generation, end" }
      ]);
      return {
        update: function (t) {
          var e1 = ease(clamp(t / 0.3, 0, 1)), e2 = ease(clamp((t - 0.3) / 0.3, 0, 1)), e3 = ease(clamp((t - 0.6) / 0.25, 0, 1));
          var dC = "M" + px[0] + " " + py(comp[0]);
          if (e1 > 0) dC += " L" + (px[0] + (px[1] - px[0]) * e1) + " " + (py(comp[0]) + (py(comp[1]) - py(comp[0])) * e1);
          if (e2 > 0) dC = "M" + px[0] + " " + py(comp[0]) + " L" + px[1] + " " + py(comp[1]) + " L" + (px[1] + (px[2] - px[1]) * e2) + " " + (py(comp[1]) + (py(comp[2]) - py(comp[1])) * e2);
          pathC.setAttribute("d", dC);
          var dG = "M" + px[0] + " " + py(gen[0]);
          if (e1 > 0) dG += " L" + (px[0] + (px[1] - px[0]) * e1) + " " + (py(gen[0]) + (py(gen[1]) - py(gen[0])) * e1);
          if (e2 > 0) dG = "M" + px[0] + " " + py(gen[0]) + " L" + px[1] + " " + py(gen[1]) + " L" + (px[1] + (px[2] - px[1]) * e2) + " " + (py(gen[0]) + (py(gen[2]) - py(gen[0])) * e2);
          pathG.setAttribute("d", dG);
          dotsC[0].setAttribute("opacity", e1 > 0 ? 1 : 0);
          dotsG[0].setAttribute("opacity", e1 > 0 ? 1 : 0);
          labs[0].setAttribute("opacity", e1 > 0 ? 1 : 0);
          labs[1].setAttribute("opacity", e1 > 0 ? 1 : 0);
          dotsC[1].setAttribute("opacity", e2 > 0 ? 1 : 0);
          dotsG[1].setAttribute("opacity", e2 > 0 ? 1 : 0);
          labs[2].setAttribute("opacity", e2 > 0 ? 1 : 0);
          labs[3].setAttribute("opacity", e2 > 0 ? 1 : 0);
          dotsC[2].setAttribute("opacity", e3 > 0.9 ? 1 : 0);
          dotsG[2].setAttribute("opacity", e3 > 0.9 ? 1 : 0);
          labs[4].setAttribute("opacity", e3 > 0.9 ? 1 : 0);
          labs[5].setAttribute("opacity", e3 > 0.9 ? 1 : 0);
          ctr.set([
            "42.64%",
            e3 > 0.5 ? "72.79%" : (53.31 + 19.48 * e3).toFixed(2) + "%",
            e3 > 0.5 ? "78.07%" : (52.00 + 26.07 * e3).toFixed(2) + "%"
          ]);
        }
      };
    });

  step("The payoff: coupling beats the non-coupled system by 14.8 and 17.1 points.",
    "end-of-study FULL vs non-coupled baseline at the same point: +14.80 comprehension, +17.10 generation",
    function (g) {
      var rows = [
        { lab: "Round 1 · no coupling", c1: 42.64, c2: 48.45, dim: true },
        { lab: "End of study · FULL", c1: 72.79, c2: 78.07, dim: false }
      ];
      var i;
      for (i = 0; i < 2; i++) {
        var r = rows[i], y = 165 + i * 96;
        TX(g, 60, y, r.lab, { "font-size": 16, "font-weight": 700, fill: r.dim ? C.dim : C.ink });
        var col = r.dim ? C.dim : C.blue;
        var w1 = (r.c1 - 30) / 60 * 440, w2 = (r.c2 - 30) / 60 * 440;
        S("rect", { x: 60, y: y + 14, width: w1, height: 20, rx: 4, fill: col, opacity: 0.8 }, g);
        TX(g, 60 + w1 + 12, y + 29, "comprehension " + r.c1.toFixed(2) + "%", { "font-size": 14, fill: r.dim ? C.dim : C.blue });
        var col2 = r.dim ? C.dim : C.teal;
        S("rect", { x: 60, y: y + 42, width: w2, height: 20, rx: 4, fill: col2, opacity: 0.8 }, g);
        TX(g, 60 + w2 + 12, y + 57, "generation " + r.c2.toFixed(2) + "%", { "font-size": 14, fill: r.dim ? C.dim : C.teal });
      }
      var badges = [
        { x: 690, lab: "+14.80", sub: "comp. gap" },
        { x: 860, lab: "+17.10", sub: "gen. gap" }
      ];
      for (i = 0; i < 2; i++) {
        var b = badges[i];
        S("rect", { x: b.x - 65, y: 170, width: 130, height: 78, rx: 8, fill: "rgba(245,166,35,0.1)", stroke: C.orange, "stroke-width": 1.5 }, g);
        TX(g, b.x, 202, b.lab, { "text-anchor": "middle", "font-size": 24, "font-weight": 800, fill: C.orange });
        TX(g, b.x, 228, b.sub, { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      }
      var note = TX(g, 60, 380, "up to +26% absolute from coupling alone — the same model, better at both roles", { "font-size": 15, fill: C.sub, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "comprehension (FULL, end)" },
        { x: 480, c: C.teal, label: "generation (FULL, end)" },
        { x: 780, c: C.orange, label: "biggest absolute gain" }
      ]);
      return {
        update: function (t) {
          note.setAttribute("opacity", ease(clamp((t - 0.6) / 0.25, 0, 1)));
          ctr.set([
            (30 + 42.79 * ease(clamp(t / 0.4, 0, 1))).toFixed(2) + "%",
            (30 + 48.07 * ease(clamp((t - 0.15) / 0.4, 0, 1))).toFixed(2) + "%",
            "+" + (26.07 * ease(clamp((t - 0.5) / 0.3, 0, 1))).toFixed(2) + "%"
          ]);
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
    TX(svg, 40, 54, "CoGen: one model, two roles, one game", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One VLM plays speaker and listener with humans — coupling the roles gains up to 26%.", { "font-size": 17, fill: C.sub });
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