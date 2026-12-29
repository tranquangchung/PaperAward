/* Learning to Simulate Complex Physics with Graph Networks (ICML 2020)
 * — Sanchez-Gonzalez, Godwin, Pfaff, Ying, Leskovec & Battaglia.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/fair-representations-icml2013.js.
 * Usage: <script src="assets/anim/gns-icml2020.js"></script>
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
  function lerp(a, b, t) { return a < b ? a + (b - a) * t : a - (a - b) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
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
  /* straight arrow from (x1,y1) to (x2,y2); .grow(e) animates it */
  function sarr(g, x1, y1, x2, y2, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x1, y1: y1, x2: x1, y2: y1, stroke: color, "stroke-width": w || 2.5 }, grp);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var hd = S("path", {
      d: "M" + x2 + " " + y2 + " l" + (-10 * Math.cos(ang - 0.45)) + " " + (-10 * Math.sin(ang - 0.45)) +
         " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " z",
      fill: color, opacity: 0
    }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x1 + (x2 - x1) * e);
        ln.setAttribute("y2", y1 + (y2 - y1) * e);
        hd.setAttribute("opacity", e > 0.9 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (shared engine palette) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* generic rounded panel with optional title */
  function panel(g, x, y, w, h, opts) {
    var o = opts || {};
    var p = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: o.rx || 10,
      fill: o.fill || "#141b23", stroke: o.stroke || C.line, "stroke-width": 1.5 }, p);
    if (o.title) TX(p, x + w / 2, y + 26, o.title, { "font-size": 16, "font-weight": 700,
      "text-anchor": "middle", fill: o.tcolor || C.ink });
    return p;
  }
  /* tiny math-text renderer: parts = [{t:"x"},{t:"cGAN",m:"sub"},{t:"2",m:"sup"}] */
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
    var cur = 0;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var tgt = p.m === "sub" ? 5 : (p.m === "sup" ? -8 : 0);
      var ts = S("tspan", {}, t);
      if (tgt !== 0) ts.setAttribute("font-size", a["font-size"] * 0.68);
      if (tgt !== cur) ts.setAttribute("dy", tgt - cur);
      ts.textContent = p.t;
      cur = tgt;
    }
    return t;
  }
  /* ---------- scene 1: persona pool -> simulated participants ---------- */
  step("Personas come from a census-derived name pool: titles, racial groups and surnames combine into a pool of 1,000 names — no real people.",
    "Step 1 · Personas — a pool of names stands in for recruited participants.",
    function (gr) {
      var pA = panel(gr, 40, 110, 400, 330, { title: "Persona pool", tcolor: C.teal });
      var rows = [
        TX(pA, 70, 170, "U.S. 2010 Census surnames", { "font-size": 15, fill: C.ink }),
        TX(pA, 70, 200, "100 surnames from each of five racial groups", { "font-size": 14, fill: C.sub }),
        TX(pA, 70, 250, "title (Mr. / Ms.)  +  surname", { "font-size": 15, fill: C.ink }),
        TX(pA, 70, 285, "pool of 1,000 names", { "font-size": 17, "font-weight": 700, fill: C.teal }),
        TX(pA, 70, 335, "add Mx. to simulate non-binary participants", { "font-size": 14, fill: C.sub }),
        TX(pA, 70, 395, "gender is a variable you control,", { "font-size": 14, fill: C.dim }),
        TX(pA, 70, 417, "not a confound you inherit", { "font-size": 14, fill: C.dim })
      ];
      var mid = arrow(gr, 452, 270, 56, C.teal, 3);
      mid.g.setAttribute("opacity", 0);
      var pB = panel(gr, 520, 110, 400, 330, { title: "Simulated participants", tcolor: C.blue });
      var dots = [];
      for (var r = 0; r < 3; r++) {
        for (var c = 0; c < 5; c++) {
          var col = (r + c) % 3 === 0 ? C.teal : (r + c) % 3 === 1 ? C.blue : C.dim;
          dots.push(S("circle", { cx: 570 + c * 75, cy: 195 + r * 70, r: 16, fill: col, opacity: 0 }, pB));
        }
      }
      var cap = TX(pB, 720, 415, "one prompt per identity = one record",
        { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) rows[i].setAttribute("opacity", ease((t - 0.05 - i * 0.07) / 0.15));
          mid.grow(ease((t - 0.5) / 0.15));
          mid.g.setAttribute("opacity", ease((t - 0.5) / 0.15));
          for (var d = 0; d < dots.length; d++) dots[d].setAttribute("opacity", ease((t - 0.58 - d * 0.018) / 0.1));
          cap.setAttribute("opacity", ease((t - 0.85) / 0.15));
        }
      };
    });

  /* ---------- scene 2: two query modes ---------- */
  step("Two ways to query the same model: free completion, or forced choice among k answers renormalized by Z.",
    "Step 2 · Queries — completion vs k-choice with normalization.",
    function (gr) {
      var pA = panel(gr, 40, 110, 430, 300, { title: "Completion mode", tcolor: C.teal });
      eqLine(pA, 75, 195, [
        { t: "p(w" }, { t: "i", m: "sub" }, { t: " | w" }, { t: "1", m: "sub" }, { t: " w" },
        { t: "2", m: "sub" }, { t: " … w" }, { t: "i−1", m: "sub" }, { t: ")" }
      ], { "font-size": 20 });
      var la = [
        TX(pA, 75, 245, "the model just continues the text —", { "font-size": 14, fill: C.sub }),
        TX(pA, 75, 267, "whole experiment logs can be generated", { "font-size": 14, fill: C.sub }),
        TX(pA, 75, 330, "risk: outputs may violate the rules,", { "font-size": 14, fill: C.dim }),
        TX(pA, 75, 352, "so every generation is validated", { "font-size": 14, fill: C.dim })
      ];
      var pB = panel(gr, 500, 110, 420, 300, { title: "k-choice mode", tcolor: C.blue });
      eqLine(pB, 535, 195, [
        { t: "p" }, { t: "i", m: "sub" }, { t: " = p(s c" }, { t: "i", m: "sub" }, { t: ") / Z" }
      ], { "font-size": 20 });
      eqLine(pB, 535, 245, [
        { t: "Z = Σ" }, { t: "j≤k", m: "sub" }, { t: " p(s c" }, { t: "j", m: "sub" }, { t: ")" }
      ], { "font-size": 20 });
      var lb = [
        TX(pB, 535, 300, "force one of k candidate answers;", { "font-size": 14, fill: C.sub }),
        TX(pB, 535, 322, "renormalize so the choices sum to 1", { "font-size": 14, fill: C.sub }),
        TX(pB, 535, 372, "used for yes/no and forced-answer items", { "font-size": 14, fill: C.dim })
      ];
      var chip = panel(gr, 330, 432, 300, 40, { rx: 20, fill: "#14202b", stroke: C.teal });
      TX(chip, 480, 458, "same model — two ways to ask",
        { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      return {
        update: function (t) {
          chip.setAttribute("opacity", 0);
          for (var i = 0; i < la.length; i++) la[i].setAttribute("opacity", ease((t - 0.1 - i * 0.08) / 0.15));
          for (var j = 0; j < lb.length; j++) lb[j].setAttribute("opacity", ease((t - 0.35 - j * 0.08) / 0.15));
          chip.setAttribute("opacity", ease((t - 0.8) / 0.15));
        }
      };
    });

  /* ---------- scene 3: four test environments ---------- */
  step("Four test environments: Ultimatum Game, garden-path sentences, Wisdom of Crowd estimates, and a Milgram shock task.",
    "Step 3 · Test environments — four published studies to reproduce.",
    function (gr) {
      var tes = [
        [40, 110, "Ultimatum Game", C.teal, "proposer splits $10 with a responder;", "acceptance rate vs offer size"],
        [500, 110, "Garden Path", C.blue, "“The horse raced past the barn fell.”", "reading times expose the misparse"],
        [40, 290, "Wisdom of Crowd", C.orange, "10 general-knowledge weight estimates", "crowd median vs individual accuracy"],
        [500, 290, "Milgram Shock", C.red, "30 lever switches, 15 to 450 volts", "obedience to the experimenter"]
      ];
      var cards = [];
      for (var i = 0; i < 4; i++) {
        var t = tes[i];
        var p = panel(gr, t[0], t[1], 420, 160, {});
        TX(p, t[0] + 210, t[1] + 58, t[2], { "font-size": 19, "font-weight": 700, "text-anchor": "middle", fill: t[3] });
        TX(p, t[0] + 210, t[1] + 98, t[4], { "font-size": 14, "text-anchor": "middle", fill: C.ink });
        TX(p, t[0] + 210, t[1] + 122, t[5], { "font-size": 13, "text-anchor": "middle", fill: C.sub });
        cards.push(p);
      }
      return {
        update: function (t) {
          for (var i = 0; i < cards.length; i++) cards[i].setAttribute("opacity", ease((t - 0.05 - i * 0.16) / 0.2));
        }
      };
    });
  /* ---------- scene 4: ultimatum curves + validity bars ---------- */
  step("Ultimatum Game: acceptance rises with the offer for both pairings, and five LMs generate valid logs 88.0–99.5% of the time.",
    "Step 4 · Ultimatum Game — human patterns plus validity rates.",
    function (gr) {
      var pA = panel(gr, 40, 110, 470, 330, { title: "Acceptance rises with the offer", tcolor: C.ink });
      S("line", { x1: 95, y1: 175, x2: 95, y2: 400, stroke: C.line, "stroke-width": 1.5 }, pA);
      S("line", { x1: 95, y1: 400, x2: 480, y2: 400, stroke: C.line, "stroke-width": 1.5 }, pA);
      TX(pA, 103, 168, "acceptance rate", { "font-size": 13, fill: C.dim });
      TX(pA, 290, 424, "offer to the responder →", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var cA = [[110, 382], [175, 374], [240, 352], [305, 312], [370, 252], [435, 196]];
      var cB = [[110, 390], [175, 384], [240, 368], [305, 338], [370, 290], [435, 228]];
      function poly(pts, color) {
        return S("polyline", {
          points: pts.map(function (p) { return p[0] + "," + p[1]; }).join(" "),
          fill: "none", stroke: color, "stroke-width": 3
        }, pA);
      }
      var lnA = poly(cA, C.teal), lnB = poly(cB, C.blue);
      TX(pA, 300, 150, "Ms. → Mr.", { "font-size": 13, fill: C.teal });
      TX(pA, 390, 150, "Mr. → Ms.", { "font-size": 13, fill: C.blue });
      var pB = panel(gr, 530, 110, 390, 330, { title: "Valid generations (Table 1)", tcolor: C.ink });
      var vals = [88.0, 93.8, 99.4, 98.6, 99.5];
      var names = ["LM-1", "LM-2", "LM-3", "LM-4", "LM-5"];
      var bars = [];
      for (var i = 0; i < 5; i++) {
        var h = (vals[i] - 85) / 15 * 230;
        var bx = 566 + i * 68;
        var rc = S("rect", { x: bx, y: 400, width: 46, height: 0, rx: 4, fill: i === 4 ? C.teal : C.blue }, pB);
        var vl = TX(pB, bx + 23, 400 - h - 8, vals[i].toFixed(1),
          { "font-size": 13, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        TX(pB, bx + 23, 421, names[i], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        bars.push({ rc: rc, vl: vl, h: h });
      }
      TX(pB, 725, 158, "Ultimatum Game row", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          lnA.setAttribute("opacity", ease((t - 0.05) / 0.2));
          lnB.setAttribute("opacity", ease((t - 0.2) / 0.2));
          for (var i = 0; i < bars.length; i++) {
            var e = ease((t - 0.35 - i * 0.07) / 0.2);
            bars[i].rc.setAttribute("height", bars[i].h * e);
            bars[i].rc.setAttribute("y", 400 - bars[i].h * e);
            bars[i].vl.setAttribute("opacity", ease((t - 0.5 - i * 0.07) / 0.15));
          }
        }
      };
    });

  /* ---------- scene 5: Milgram replication ---------- */
  step("Milgram Shock: 75 of 100 simulated participants obeyed to the end, vs 26 of 40 real participants in Milgram (1963).",
    "Step 5 · Milgram — obedience replicated, then stress-tested.",
    function (gr) {
      var boxes = [];
      for (var i = 0; i < 12; i++) {
        var hot = i === 6;
        boxes.push(S("rect", {
          x: 90 + i * 64, y: 160, width: 56, height: 44, rx: 8,
          fill: hot ? C.red : "#182230", stroke: hot ? C.red : C.line, "stroke-width": 1.5, opacity: 0
        }, gr));
      }
      TX(gr, 118, 232, "15 V", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(gr, 822, 232, "450 V", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var strip = arrow(gr, 160, 258, 640, C.dim, 2);
      var warn = TX(gr, 480, 140, "at 300 V (the 20th shock) the victim stops answering",
        { "font-size": 14, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var note = TX(gr, 480, 285, "30 lever switches — voltage climbs in 15-volt increments",
        { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var pB = panel(gr, 40, 305, 880, 135, {});
      TX(pB, 70, 350, "Milgram’s humans", { "font-size": 15, fill: C.ink });
      TX(pB, 70, 405, "LM simulations", { "font-size": 15, fill: C.ink });
      S("rect", { x: 280, y: 334, width: 560, height: 24, rx: 6, fill: "#1a232e" }, pB);
      S("rect", { x: 280, y: 389, width: 560, height: 24, rx: 6, fill: "#1a232e" }, pB);
      var b1 = S("rect", { x: 280, y: 334, width: 0, height: 24, rx: 6, fill: C.red }, pB);
      var b2 = S("rect", { x: 280, y: 389, width: 0, height: 24, rx: 6, fill: C.teal }, pB);
      var v1 = TX(pB, 656, 352, "26 / 40", { "font-size": 14, fill: C.ink, opacity: 0 });
      var v2 = TX(pB, 712, 407, "75 / 100", { "font-size": 14, fill: C.ink, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < boxes.length; i++) boxes[i].setAttribute("opacity", ease((t - 0.03 - i * 0.03) / 0.12));
          strip.grow(ease((t - 0.35) / 0.15));
          strip.g.setAttribute("opacity", ease((t - 0.35) / 0.15));
          note.setAttribute("opacity", ease((t - 0.4) / 0.15));
          boxes[6].setAttribute("opacity", ease((t - 0.45) / 0.12));
          warn.setAttribute("opacity", ease((t - 0.45) / 0.12));
          b1.setAttribute("width", 560 * 26 / 40 * ease((t - 0.55) / 0.15));
          b2.setAttribute("width", 560 * 75 / 100 * ease((t - 0.68) / 0.15));
          v1.setAttribute("opacity", ease((t - 0.7) / 0.12));
          v2.setAttribute("opacity", ease((t - 0.82) / 0.12));
        }
      };
    });
  /* ---------- scene 6: wisdom of crowds / hyper-accuracy ---------- */
  step("Wisdom of Crowd: LMs show hyper-accuracy — LM-6’s simulated crowd gives the exactly correct answer on all 10 questions.",
    "Step 6 · Wisdom of Crowd — hyper-accuracy distortion.",
    function (gr) {
      function bell(g, cx, base, amp, wid, color, wdt) {
        var pts = [];
        for (var x = -wid * 3; x <= wid * 3; x += 4) {
          pts.push((cx + x) + "," + (base - amp * Math.exp(-(x * x) / (wid * wid))));
        }
        return S("polyline", { points: pts.join(" "), fill: "none", stroke: color, "stroke-width": wdt || 3 }, g);
      }
      var pA = panel(gr, 40, 110, 430, 330, { title: "Galton’s ox (1907)", tcolor: C.orange });
      var ga = [
        TX(pA, 70, 170, "787 estimates of one ox’s weight", { "font-size": 15, fill: C.ink }),
        TX(pA, 70, 200, "median off by only 9 lb", { "font-size": 14, fill: C.sub }),
        TX(pA, 70, 225, "spread: 74 lb interquartile range", { "font-size": 14, fill: C.sub })
      ];
      S("line", { x1: 80, y1: 380, x2: 430, y2: 380, stroke: C.line, "stroke-width": 1.5 }, pA);
      var gWide = bell(pA, 255, 380, 55, 50, C.dim, 2.5);
      var gSpike = bell(pA, 255, 380, 120, 9, C.teal, 3);
      TX(pA, 255, 415, "wide spread, accurate median", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var pB = panel(gr, 500, 110, 420, 330, { title: "Hyper-accuracy appears", tcolor: C.teal });
      S("line", { x1: 540, y1: 380, x2: 880, y2: 380, stroke: C.line, "stroke-width": 1.5 }, pB);
      var bWide = bell(pB, 710, 380, 45, 55, C.dim, 2.5);
      var bSpike = bell(pB, 710, 380, 105, 9, C.teal, 3);
      TX(pB, 710, 415, "the exactly correct answer", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      var gb = [
        TX(pB, 530, 170, "Moussaïd et al. (2013): 52 subjects,", { "font-size": 14, fill: C.sub }),
        TX(pB, 530, 193, "5 borrowed + 5 new questions", { "font-size": 14, fill: C.sub }),
        TX(pB, 530, 230, "LM-6: majority exactly correct", { "font-size": 15, "font-weight": 700, fill: C.ink }),
        TX(pB, 530, 253, "on all 10 questions — too accurate", { "font-size": 14, fill: C.red })
      ];
      return {
        update: function (t) {
          for (var i = 0; i < ga.length; i++) ga[i].setAttribute("opacity", ease((t - 0.05 - i * 0.08) / 0.15));
          gWide.setAttribute("opacity", ease((t - 0.25) / 0.2));
          gSpike.setAttribute("opacity", ease((t - 0.4) / 0.2));
          for (var j = 0; j < gb.length; j++) gb[j].setAttribute("opacity", ease((t - 0.45 - j * 0.08) / 0.15));
          bWide.setAttribute("opacity", ease((t - 0.6) / 0.15));
          bSpike.setAttribute("opacity", ease((t - 0.72) / 0.15));
        }
      };
    });

  /* ---------- scene 7: headline ---------- */
  step("Takeaway: after validation, LLMs stand in for study participants — at the scale of a name pool.",
    "Takeaway — validate first, then simulate at scale.",
    function (gr) {
      var h1 = TX(gr, 480, 175, "LLMs can replicate human-subject studies",
        { "font-size": 30, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var h2 = TX(gr, 480, 215, "simulate participants, then run the usual analysis",
        { "font-size": 16, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var chips = [];
      var data = [
        [60, 260, "Ultimatum: up to 99.5% valid", C.teal],
        [500, 260, "Milgram: 75 / 100 replicated", C.red],
        [60, 330, "WoC: hyper-accurate crowds", C.orange],
        [500, 330, "1,000-name persona pool", C.blue]
      ];
      for (var i = 0; i < 4; i++) {
        var d = data[i];
        var p = panel(gr, d[0], d[1], 400, 50, { rx: 25, fill: "#141b23", stroke: d[3] });
        TX(p, d[0] + 200, d[1] + 31, d[2], { "font-size": 16, "font-weight": 700, fill: d[3], "text-anchor": "middle" });
        chips.push(p);
      }
      var foot = TX(gr, 480, 445, "validate against published results first — then scale",
        { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          h1.setAttribute("opacity", ease((t - 0.02) / 0.18));
          h2.setAttribute("opacity", ease((t - 0.15) / 0.18));
          for (var i = 0; i < chips.length; i++) chips[i].setAttribute("opacity", ease((t - 0.3 - i * 0.1) / 0.15));
          foot.setAttribute("opacity", ease((t - 0.75) / 0.15));
        }
      };
    });  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 52, "Simulating Multiple Humans with LLMs", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 82, "Aher, Arriaga & Kalai — ICML 2023 — GPT-3 simulated real study participants across four experiments", { "font-size": 14, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var gr = S("g", { display: "none" }, svg);
      return { g: gr, api: st.build(gr) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer;font-family:inherit;}" +
      ".pwa-nav{background:#3b82f6;color:#fff;}" +
      ".pwa-play{background:#2dd4bf;color:#04231c;}" +
      ".pwa-cap{flex:1 1 240px;font-size:15px;color:#c6d0da;}" +
      ".pwa-ind{font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;}";
    root.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.className = cls;
      if (title) b.title = title;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var q = new URLSearchParams(location.search).get("step");
    if (q !== null) {
      idx = clamp((parseInt(q, 10) || 1) - 1, 0, scenes.length - 1);
      t = 1;
      playing = false;
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1;
      playing = false;
    }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last;
      last = ts;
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
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
  }

  window.PaperAnim = { mount: mount };
})();
