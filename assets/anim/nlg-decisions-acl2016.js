/* assets/anim/nlg-decisions-acl2016.js - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/edm-neurips2022.js (word2vec/glove lineage).
 * Usage: <script src="assets/anim/edm-neurips2022.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }


  /* ================= scene 1 — numbers people misread ================= */
  step(
    "Numbers encode risk badly: in a German-American study about 30 percent of participants could not rank 1 in 100, 1 in 1000 and 1 in 10 by size. If simple fractions fool people, shaded probability charts will too.",
    "the risk question most people fail: which number is the biggest risk?",
    function (g) {
      TX(g, 480, 150, "Which of these represents the biggest risk?", { "font-size": 20, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      var cards = [], i;
      var opts = ["1 in 100", "1 in 1000", "1 in 10"];
      var xs = [240, 480, 720];
      for (i = 0; i < 3; i++) {
        var r = S("rect", { x: xs[i] - 90, y: 190, width: 180, height: 64, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
        var t = TX(g, xs[i], 230, opts[i], { "font-size": 22, "text-anchor": "middle", fill: C.ink });
        cards.push([r, t]);
      }
      var ring = S("rect", { x: 624, y: 184, width: 192, height: 76, rx: 12, fill: "none", stroke: "#3aa76d", "stroke-width": 3 }, g);
      var best = TX(g, 720, 292, "biggest risk", { "font-size": 15, "text-anchor": "middle", fill: "#3aa76d" });
      var l1 = TX(g, 160, 350, "About 30% of participants in a German-American study got this ranking wrong", { "font-size": 16, fill: C.sub });
      var l2 = TX(g, 160, 376, "(Galesic & Garcia-Retamero 2010). If fractions this simple fool people,", { "font-size": 16, fill: C.sub });
      var l3 = TX(g, 160, 402, "shaded charts of uncertain forecasts will too - and real decisions ride on them.", { "font-size": 16, fill: C.sub });
      return {
        update: function (t) {
          for (var i = 0; i < cards.length; i++) {
            var o = clamp(t * 3 - i * 0.5, 0, 1);
            cards[i][0].setAttribute("opacity", o); cards[i][1].setAttribute("opacity", o);
          }
          var b = clamp(t * 2 - 0.9, 0, 1);
          ring.setAttribute("opacity", b); best.setAttribute("opacity", b);
          l1.setAttribute("opacity", clamp(t * 2.5 - 0.6, 0, 1));
          l2.setAttribute("opacity", clamp(t * 2.5 - 0.9, 0, 1));
          l3.setAttribute("opacity", clamp(t * 2.5 - 1.2, 0, 1));
        }
      };
    });

  /* ================= scene 2 — verbalise the probability ================= */
  step(
    "Two rule-based generators on SimpleNLG turn p = 0.30 into words: the WMO system follows the organisation's nine likelihood bands; the NATURAL system imitates BBC forecasters. Same numbers, two voices, nothing learned.",
    "WMO bands map p to phrases; NATURAL imitates broadcast forecasters",
    function (g) {
      TX(g, 80, 132, "WMO likelihood bands (Table 1)", { "font-size": 16, "font-weight": 700, fill: C.sub });
      var rows = [
        ["p > 0.99", "extremely likely"],
        ["0.90 - 0.99", "very likely"],
        ["0.70 - 0.89", "likely"],
        ["0.55 - 0.69", "probable - more likely than not"],
        ["0.45 - 0.54", "equally likely as not"],
        ["0.30 - 0.44", "possible - less likely than not"],
        ["0.10 - 0.29", "unlikely"],
        ["0.01 - 0.09", "very unlikely"],
        ["p < 0.01", "extremely unlikely"]
      ];
      var hl = S("rect", { x: 72, y: 274, width: 404, height: 24, rx: 4, fill: "rgba(45,212,167,0.14)", stroke: C.teal, "stroke-width": 1 }, g);
      var rts = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 160 + i * 26;
        rts.push(TX(g, 80, y, rows[i][0], { "font-size": 14, fill: C.ink }));
        rts.push(TX(g, 210, y, rows[i][1], { "font-size": 14, fill: C.sub }));
      }
      TX(g, 540, 132, "the same forecast, two generators", { "font-size": 16, "font-weight": 700, fill: C.sub });
      var b1 = S("rect", { x: 540, y: 150, width: 360, height: 84, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 556, 174, "WMO-based", { "font-size": 13, fill: C.teal });
      TX(g, 556, 198, "Sunny intervals with rain being", { "font-size": 15, fill: C.ink });
      TX(g, 556, 218, "possible - less likely than not", { "font-size": 15, fill: C.ink });
      var b2 = S("rect", { x: 540, y: 250, width: 360, height: 84, rx: 8, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 556, 274, "NATURAL (BBC style)", { "font-size": 13, fill: C.blue });
      TX(g, 556, 306, "Mainly dry with sunny spells", { "font-size": 15, fill: C.ink });
      var n1 = TX(g, 540, 366, "both built by hand on SimpleNLG (Gatt & Reiter 2009):", { "font-size": 14, fill: C.dim });
      var n2 = TX(g, 540, 388, "guidelines and observed expert phrasing.", { "font-size": 14, fill: C.dim });
      var noteP = TX(g, 80, 402, "input p = 0.30 falls in the highlighted band", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < rts.length; i++) rts[i].setAttribute("opacity", clamp(t * 2.4 - Math.floor(i / 2) * 0.15, 0, 1));
          noteP.setAttribute("opacity", clamp(t * 2.8 - 1.5, 0, 1));
          hl.setAttribute("opacity", clamp(t * 3 - 1.0, 0, 1));
          b1.setAttribute("opacity", clamp(t * 3 - 1.4, 0, 1));
          b2.setAttribute("opacity", clamp(t * 3 - 1.7, 0, 1));
          n1.setAttribute("opacity", clamp(t * 3 - 2.0, 0, 1));
          n2.setAttribute("opacity", clamp(t * 3.5 - 2.4, 0, 1));
        }
      };
    });
  /* ================= scene 3 — the game loop ================= */
  step(
    "The Extended Weather Game: over 4 weeks the player places an ice-cream vendor at one of 2 sites, declares confidence out of 10, then the weather is sampled from the forecast distribution - money follows the match between decision and confidence.",
    "place vendor, declare confidence, sample weather, pay",
    function (g) {
      TX(g, 480, 138, "Extended Weather Game: 4 weeks, 2 sites, ice-cream vendor", { "font-size": 17, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      var defs = [
        [110, "forecast", "rain p = 0.30", C.blue],
        [300, "decide", "site A or B", C.ink],
        [490, "confidence", "8 out of 10", C.ink],
        [680, "sample", "30% of weeks rain", C.purple],
        [862, "pay", "gain ~ dec x conf", C.teal]
      ];
      var groups = [], i;
      for (i = 0; i < defs.length; i++) {
        var d = defs[i], x = d[0] - 78, grp = [];
        grp.push(S("rect", { x: x, y: 170, width: 156, height: 84, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, g));
        grp.push(TX(g, d[0], 198, d[1], { "font-size": 14, "text-anchor": "middle", fill: C.sub }));
        grp.push(TX(g, d[0], 226, d[2], { "font-size": 14, "text-anchor": "middle", fill: d[3] === C.ink ? C.ink : d[3] }));
        if (i < 4) grp.push(arrow(g, d[0] + 82, 212, d[0] + 106, 212, C.dim));
        groups.push(grp);
      }
      var l1 = TX(g, 100, 320, "442 unique players recruited via social media; 450 unique game instances.", { "font-size": 15, fill: C.sub });
      var l2 = TX(g, 100, 348, "Confident-and-right pays most, confident-and-wrong loses - confidence must match the truth.", { "font-size": 15, fill: C.sub });
      var l3 = TX(g, 100, 376, "The outcome is drawn at random from the forecast distribution: chance, not skill, decides each week.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          for (var k = 0; k < groups.length; k++) {
            var o = clamp(t * 2.8 - k * 0.4, 0, 1);
            for (var i = 0; i < groups[k].length; i++) groups[k][i].setAttribute("opacity", o);
          }
          l1.setAttribute("opacity", clamp(t * 2.5 - 0.8, 0, 1));
          l2.setAttribute("opacity", clamp(t * 2.5 - 1.1, 0, 1));
          l3.setAttribute("opacity", clamp(t * 2.5 - 1.4, 0, 1));
        }
      };
    });

  /* ================= scene 4 — five ways to show it ================= */
  step(
    "Five presentation conditions: graphics only; each text style alone; and graphics stacked with each text style. Text is hand-written from WMO guidelines or observed BBC phrasing, so differences isolate the medium, not a learned model.",
    "graphics only | graphics + NATURAL | graphics + WMO | NATURAL only | WMO only",
    function (g) {
      function card(cx, cy, name, kind) {
        var w = 250, h = 112;
        var r = S("rect", { x: cx - w / 2, y: cy, width: w, height: h, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
        var icon = [r];
        if (kind === "g" || kind === "gb" || kind === "gw") {
          icon.push(S("rect", { x: cx - 55, y: cy + 16, width: 110, height: 42, fill: "rgba(90,167,240,0.10)", stroke: "none" }, g));
          icon.push(S("polyline", { points: (cx - 55) + "," + (cy + 52) + " " + (cx - 25) + "," + (cy + 30) + " " + (cx + 5) + "," + (cy + 48) + " " + (cx + 35) + "," + (cy + 24) + " " + (cx + 55) + "," + (cy + 40), fill: "none", stroke: C.blue, "stroke-width": 2 }, g));
        }
        var col = kind === "w" || kind === "gw" ? C.teal : C.orange;
        var lines = kind === "gb" || kind === "gw" ? 2 : (kind === "g" ? 0 : 3);
        for (var i = 0; i < lines; i++) {
          var ly = kind === "g" || kind === "gb" || kind === "gw" ? cy + 72 + i * 12 : cy + 26 + i * 14;
          icon.push(S("line", { x1: cx - 50, y1: ly, x2: cx + 30 - i * 18, y2: ly, stroke: col, "stroke-width": 3 }, g));
        }
        icon.push(TX(g, cx, cy + h - 12, name, { "font-size": 14, "text-anchor": "middle", fill: C.ink }));
        return icon;
      }
      var groups = [
        card(190, 132, "graphics only", "g"),
        card(480, 132, "graphics + NATURAL", "gb"),
        card(770, 132, "graphics + WMO", "gw"),
        card(335, 272, "NATURAL only", "n"),
        card(625, 272, "WMO only", "w")
      ];
      var n1 = TX(g, 100, 424, "graphics = best-comprehension charts (Stephens et al. 2011); text = hand-written SimpleNLG rules.", { "font-size": 14, fill: C.sub });
      var n2 = TX(g, 100, 450, "Nothing is trained - so any difference is the medium, not the model.", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          for (var k = 0; k < groups.length; k++) {
            var o = clamp(t * 2.6 - k * 0.35, 0, 1);
            for (var i = 0; i < groups[k].length; i++) groups[k][i].setAttribute("opacity", o);
          }
          n1.setAttribute("opacity", clamp(t * 2.6 - 1.2, 0, 1));
          n2.setAttribute("opacity", clamp(t * 2.6 - 1.5, 0, 1));
        }
      };
    });

  /* ================= scene 5 — Table 2: all adults ================= */
  step(
    "For all adults, words help and words plus graphics help most: graphics only earns 81.15 points on average, NLG only 101.33 (+24.8%), multi-modal 117.51 (+44%, p = 0.03). Yet NLG-only players feel less confident: 66% versus 78.5%.",
    "Table 2: gain 81.15 -> 101.33 -> 117.51; multi-modal vs graphics p = 0.03",
    function (g) {
      TX(g, 80, 126, "average monetary gain, all adults", { "font-size": 15, fill: C.sub });
      var base = 400, scale = 2.2;
      var defs = [
        [200, 81.15, "78.5%", "graphics only", C.gray],
        [430, 101.33, "66%", "NLG only", C.blue],
        [660, 117.51, "83.7%", "graphics + text", C.teal]
      ];
      var bars = [], labs = [], i;
      for (i = 0; i < 3; i++) {
        var d = defs[i], h = d[1] * scale;
        bars.push(S("rect", { x: d[0] - 55, y: base, width: 110, height: 0, rx: 4, fill: d[4], opacity: 0.85 }, g));
        labs.push(TX(g, d[0], base - h - 22, String(d[1]), { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.ink }));
        labs.push(TX(g, d[0], base - h - 6, "conf " + d[2], { "font-size": 12, "text-anchor": "middle", fill: C.dim }));
        labs.push(TX(g, d[0], 386, d[3], { "font-size": 12, "font-weight": 700, "text-anchor": "middle", fill: "#0e1217" }));
      }
      S("line", { x1: 110, y1: 400, x2: 750, y2: 400, stroke: C.sub, "stroke-width": 1.5 }, g);
      var a1 = TX(g, 780, 170, "+44% multi-modal", { "font-size": 15, "font-weight": 700, fill: C.teal });
      var a2 = TX(g, 780, 192, "vs graphics, p = 0.03", { "font-size": 13, fill: C.dim });
      var a3 = TX(g, 780, 240, "+24.8% NLG only", { "font-size": 15, "font-weight": 700, fill: C.blue });
      var a4 = TX(g, 780, 262, "despite 66% confidence", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 170, c: C.blue, label: "players" },
        { x: 400, c: C.teal, label: "game instances" },
        { x: 630, c: C.orange, label: "conditions" },
        { x: 850, c: C.purple, label: "best gain" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) {
            var e = ease(clamp(t * 2.4 - i * 0.35, 0, 1));
            var h = defs[i][1] * scale * e;
            bars[i].setAttribute("y", base - h);
            bars[i].setAttribute("height", h);
            labs[i * 3].setAttribute("opacity", e);
            labs[i * 3 + 1].setAttribute("opacity", e);
            labs[i * 3 + 2].setAttribute("opacity", clamp(t * 2.4 - i * 0.35, 0, 1));
          }
          a1.setAttribute("opacity", clamp(t * 2.8 - 1.0, 0, 1));
          a2.setAttribute("opacity", clamp(t * 2.8 - 1.2, 0, 1));
          a3.setAttribute("opacity", clamp(t * 2.8 - 1.4, 0, 1));
          a4.setAttribute("opacity", clamp(t * 2.8 - 1.6, 0, 1));
          ctr.set([
            t > 0.3 ? "442" : "-",
            t > 0.5 ? "450" : "-",
            t > 0.7 ? "5" : "-",
            t > 0.85 ? "+44%" : "-"
          ]);
        }
      };
    });

  /* ================= scene 6 — headline: the gain is women's ================= */
  step(
    "The all-adult gain is driven by women: graphics only 60.83 points, NLG only 113.86 (+87%, p < 0.05), multi-modal 118.41 (+60.74% over graphics, p = 0.05). Men score the same everywhere; their confidence favours graphics or multi-modal.",
    "Table 3: women 60.83 -> 113.86 (+87%) with text; men flat across conditions",
    function (g) {
      TX(g, 80, 126, "female players (Table 3)", { "font-size": 15, fill: C.sub });
      var base = 400, scale = 2.2;
      var defs = [
        [150, 60.83, "graphics only", C.gray],
        [280, 113.86, "NLG only", C.purple],
        [410, 118.41, "graphics + text", C.teal]
      ];
      var bars = [], labs = [], i;
      for (i = 0; i < 3; i++) {
        var d = defs[i], h = d[1] * scale;
        bars.push(S("rect", { x: d[0] - 50, y: base, width: 100, height: 0, rx: 4, fill: d[3], opacity: 0.85 }, g));
        labs.push(TX(g, d[0], base - h - 10, String(d[1]), { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink }));
        labs.push(TX(g, d[0], 386, d[2], { "font-size": 11, "font-weight": 700, "text-anchor": "middle", fill: "#0e1217" }));
      }
      S("line", { x1: 80, y1: 400, x2: 480, y2: 400, stroke: C.sub, "stroke-width": 1.5 }, g);
      var up = S("path", { d: "M 165 258 Q 220 190 268 142", fill: "none", stroke: C.red, "stroke-width": 2.5, "stroke-dasharray": "5 4" }, g);
      var upl = TX(g, 170, 185, "+87%", { "font-size": 17, "font-weight": 800, fill: C.red });
      var r1 = TX(g, 540, 150, "women: text lifts decisions 87%", { "font-size": 15, fill: C.ink });
      var r2 = TX(g, 540, 172, "over graphics (p < 0.05, +53.03)", { "font-size": 13, fill: C.dim });
      var r3 = TX(g, 540, 206, "multi-modal adds +60.74% over graphics", { "font-size": 13, fill: C.dim });
      var r4 = TX(g, 540, 228, "(p = 0.05) and +15% confidence over text.", { "font-size": 13, fill: C.dim });
      var r5 = TX(g, 540, 270, "men: similar scores in every condition;", { "font-size": 13, fill: C.sub });
      var r6 = TX(g, 540, 292, "confident with graphics (81%) or multi-modal", { "font-size": 13, fill: C.sub });
      var r7 = TX(g, 540, 314, "(85%) over text (p = 0.01).", { "font-size": 13, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 170, c: C.blue, label: "players" },
        { x: 400, c: C.teal, label: "game instances" },
        { x: 630, c: C.orange, label: "NLG gain, all" },
        { x: 850, c: C.red, label: "NLG gain, women" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) {
            var e = ease(clamp(t * 2.4 - i * 0.35, 0, 1));
            var h = defs[i][1] * scale * e;
            bars[i].setAttribute("y", base - h);
            bars[i].setAttribute("height", h);
            labs[i * 2].setAttribute("opacity", e);
            labs[i * 2 + 1].setAttribute("opacity", clamp(t * 2.4 - i * 0.35, 0, 1));
          }
          var u = clamp(t * 2.6 - 1.2, 0, 1);
          up.setAttribute("opacity", u); upl.setAttribute("opacity", u);
          r1.setAttribute("opacity", clamp(t * 3.5 - 1.2, 0, 1));
          r2.setAttribute("opacity", clamp(t * 3.5 - 1.4, 0, 1));
          r3.setAttribute("opacity", clamp(t * 3.5 - 1.6, 0, 1));
          r4.setAttribute("opacity", clamp(t * 3.5 - 1.8, 0, 1));
          r5.setAttribute("opacity", clamp(t * 3.5 - 2.0, 0, 1));
          r6.setAttribute("opacity", clamp(t * 3.5 - 2.2, 0, 1));
          r7.setAttribute("opacity", clamp(t * 3.5 - 2.4, 0, 1));
          ctr.set([
            t > 0.3 ? "442" : "-",
            t > 0.5 ? "450" : "-",
            t > 0.7 ? "+24.8%" : "-",
            t > 0.85 ? "+87%" : "-"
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
    TX(svg, 40, 54, "DO WORDS BEAT CHARTS FOR UNCERTAIN DATA?", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Gkatzia, Lemon & Rieser (ACL 2016): words for uncertainty lifted decisions 24% over charts, 44% combined", { "font-size": 16, fill: C.sub });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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