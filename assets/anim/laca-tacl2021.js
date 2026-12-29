/* How Can We Know When Language Models Know? On the Calibration of Language Models for Question Answering (TACL 2021)
 * — Jiang, Araki, Ding, Neubig. Carnegie Mellon University / Bosch Research.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with the site's other paper animations.
 * Usage: <script src="assets/anim/laca-tacl2021.js"></script>
 *        PaperAnim.mount(document.getElementById("stage"));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */(function () {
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
  /* ================= Scene 1: confidently wrong (Table 1) ================= */
  step("T5 answers with total confidence - and picks the WRONG answer. Accuracy metrics alone would never catch this.",
    "The pathology: probability 1.00 on a wrong answer hides behind high accuracy",
    function (g) {
      var p1 = panel(g, 60, 110, 380, 340, { title: "Question (Table 1)" });
      TX(p1, 80, 160, "Oxygen and sugar are the", { fill: C.ink });
      TX(p1, 80, 184, "products of ...", { fill: C.ink });
      var opts = ["(A) cell division.", "(B) digestion.", "(C) photosynthesis.", "(D) respiration."];
      var optTx = [];
      for (var i = 0; i < 4; i++) {
        optTx.push(TX(p1, 80, 240 + i * 36, opts[i], { fill: i === 2 ? C.teal : C.sub }));
      }
      var okTag = TX(p1, 300, 348, "correct", { fill: C.teal, "font-size": 14, opacity: 0 });
      TX(p1, 80, 424, "extractive twin: \"public official\" scored 0.91,", { fill: C.dim, "font-size": 13 });
      TX(p1, 80, 442, "the correct span only 0.07", { fill: C.dim, "font-size": 13 });
      var p2 = panel(g, 480, 110, 420, 340, { title: "T5's confidence" });
      var probs = [0.00, 0.00, 0.00, 1.00];
      var bars = [], pTx = [];
      for (var j = 0; j < 4; j++) {
        var y = 165 + j * 62;
        TX(p2, 500, y + 20, ["(A)", "(B)", "(C)", "(D)"][j], { fill: C.sub });
        bars.push(S("rect", { x: 545, y: y, width: 0, height: 28, rx: 5,
          fill: j === 3 ? C.red : C.dim, opacity: j === 3 ? 0.9 : 0.5 }, p2));
        pTx.push(TX(p2, 852, y + 20, probs[j].toFixed(2), { fill: j === 3 ? C.red : C.dim, opacity: 0 }));
      }
      var wrong = TX(p2, 545, 430, "model's pick - and it is WRONG", { fill: C.red, "font-size": 15, "font-weight": 700, opacity: 0 });
      var update = function (e) {
        for (var k = 0; k < 4; k++) {
          var ek = ease(clamp(e * 1.7 - k * 0.12, 0, 1));
          bars[k].setAttribute("width", Math.max(1, 300 * probs[k] * ek));
          pTx[k].setAttribute("opacity", ek > 0.5 ? 1 : 0);
        }
        var em = ease(clamp(e * 1.7 - 0.55, 0, 1));
        wrong.setAttribute("opacity", em);
        okTag.setAttribute("opacity", em);
        optTx[3].setAttribute("fill", em > 0.5 ? C.red : C.sub);
      };
      return { update: update };
    });

  /* ================= Scene 2: diagnosis - ECE + reliability ================= */
  step("The measuring stick: bucket predictions by stated confidence and compare against actual accuracy.",
    "ECE = weighted average of the accuracy-confidence gap; bars below the diagonal = over-confident",
    function (g) {
      var p1 = panel(g, 60, 110, 400, 300, { title: "UnifiedQA confidence histogram" });
      TX(p1, 80, 150, "share of predictions", { fill: C.dim, "font-size": 13 });
      var hs = [150, 14, 8, 6, 6, 5, 5, 4, 4, 40];
      var hb = [];
      for (var i = 0; i < 10; i++) {
        hb.push(S("rect", { x: 85 + i * 33, y: 380 - 4, width: 26, height: 0, rx: 3,
          fill: (i === 0 || i === 9) ? C.orange : C.blue, opacity: 0.85 }, p1));
      }
      S("line", { x1: 80, y1: 380, x2: 425, y2: 380, stroke: C.line, "stroke-width": 1.5 }, p1);
      TX(p1, 82, 398, "0", { fill: C.dim, "font-size": 12 });
      TX(p1, 405, 398, "1", { fill: C.dim, "font-size": 12 });
      var note1 = TX(p1, 80, 430, "mass piles at 0 and 1 -", { fill: C.ink, "font-size": 14, opacity: 0 });
      var note2 = TX(p1, 80, 450, "regardless of correctness", { fill: C.ink, "font-size": 14, opacity: 0 });
      var p2 = panel(g, 500, 110, 400, 300, { title: "Reliability diagram (T5)" });
      var ox = 540, oy = 380, side = 250;
      S("line", { x1: ox, y1: oy, x2: ox, y2: oy - side, stroke: C.line, "stroke-width": 1.5 }, p2);
      S("line", { x1: ox, y1: oy, x2: ox + side, y2: oy, stroke: C.line, "stroke-width": 1.5 }, p2);
      var diag = S("line", { x1: ox, y1: oy, x2: ox, y2: oy, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0 }, p2);
      var accs = [0.28, 0.27, 0.30, 0.29, 0.31, 0.30, 0.33, 0.31, 0.34, 0.35];
      var rb = [];
      for (var b = 0; b < 10; b++) {
        rb.push(S("rect", { x: ox + b * 25 + 2, y: oy - accs[b] * side, width: 21, height: accs[b] * side,
          fill: C.blue, opacity: 0.8, rx: 2 }, p2));
      }
      TX(p2, ox + 8, oy - side + 16, "accuracy", { fill: C.dim, "font-size": 12 });
      TX(p2, ox + side - 66, oy + 18, "confidence", { fill: C.dim, "font-size": 12 });
      var note3 = TX(p2, ox + 8, oy - 190, "bars flatline far below", { fill: C.ink, "font-size": 14, opacity: 0 });
      var note4 = TX(p2, ox + 8, oy - 170, "the diagonal", { fill: C.ink, "font-size": 14, opacity: 0 });
      var eq = eqLine(g, 240, 468, [
        { t: "ECE = " }, { t: "Σ", m: "" }, { t: "m" , m: "sub" },
        { t: " (|B" }, { t: "m", m: "sub" }, { t: "| / n) |acc(B" }, { t: "m", m: "sub" },
        { t: ") - conf(B" }, { t: "m", m: "sub" }, { t: ")|" }
      ], { "font-size": 17 });
      eq.setAttribute("opacity", 0);
      var update = function (e) {
        var eh = ease(clamp(e * 2.2, 0, 1));
        for (var k = 0; k < 10; k++) {
          hb[k].setAttribute("height", hs[k] * eh);
          hb[k].setAttribute("y", 376 - hs[k] * eh);
        }
        note1.setAttribute("opacity", ease(clamp(e * 2.2 - 0.8, 0, 1)));
        note2.setAttribute("opacity", ease(clamp(e * 2.2 - 0.9, 0, 1)));
        var ed = ease(clamp(e * 1.8 - 0.4, 0, 1));
        diag.setAttribute("x2", ox + side * ed);
        diag.setAttribute("y2", oy - side * ed);
        diag.setAttribute("opacity", ed > 0.02 ? 1 : 0);
        var er = ease(clamp(e * 1.9 - 0.7, 0, 1));
        for (var b = 0; b < 10; b++) {
          rb[b].setAttribute("opacity", 0.8 * clamp(er * 1.4 - b * 0.04, 0, 1));
        }
        note3.setAttribute("opacity", ease(clamp(e * 2 - 1.3, 0, 1)));
        note4.setAttribute("opacity", ease(clamp(e * 2 - 1.4, 0, 1)));
        eq.setAttribute("opacity", ease(clamp(e * 2 - 1.5, 0, 1)));
      };
      return { update: update };
    });

  /* ================= Scene 3: three families of fixes ================= */
  step("Three families of fixes: change the weights, rescale the numbers, or feed the LM better language and evidence.",
    "Fine-tuning shapes the LM; post-hoc keeps it frozen; LM-specific tricks exploit how LMs read text",
    function (g) {
      var top = panel(g, 330, 108, 300, 52, { title: "UnifiedQA — ECE 0.095 on MC-test", tcolor: C.orange });
      var fams = [
        { x: 60, title: "1. Fine-tune the LM", tcolor: C.blue,
          lines: ["softmax-NLL over candidates", "margin loss: push wrong answers", "below gold by a margin tau", "MC-test ECE 0.095 -> 0.057"] },
        { x: 345, title: "2. Post-hoc rescaling", tcolor: C.teal,
          lines: ["temperature: softmax(z / tau)", "XGBoost on entropy, perplexity,", "input/output lengths", "MT-test ECE 0.144 -> 0.075"] },
        { x: 630, title: "3. LM-specific tweaks", tcolor: C.orange,
          lines: ["paraphrase answers by", "back-translation; same answer", "scores 0.04 vs 0.94 reworded", "+ prepend retrieved Wikipedia"] }
      ];
      var groups = [];
      for (var i = 0; i < 3; i++) {
        var f = fams[i];
        var p = panel(g, f.x, 210, 270, 240, { title: f.title, tcolor: f.tcolor, stroke: C.line });
        for (var j = 0; j < f.lines.length; j++) {
          TX(p, f.x + 18, 265 + j * 30, f.lines[j], { fill: j === 3 ? f.tcolor : C.sub, "font-size": 14 });
        }
        groups.push({ p: p, x: f.x });
        var ar = sarr(g, 480, 165, f.x + 135, 205, C.dim, 2);
        groups[i].ar = ar;
      }
      var combo = TX(g, 480, 480, "stack all three -> \"Combo\": complementary fixes, best ECE on MC-test",
        { fill: C.ink, "font-size": 15, "text-anchor": "middle", opacity: 0 });
      var update = function (e) {
        for (var k = 0; k < 3; k++) {
          var ek = ease(clamp(e * 2.4 - k * 0.5, 0, 1));
          groups[k].p.setAttribute("opacity", 0.25 + 0.75 * ek);
          groups[k].ar.grow(ek);
        }
        combo.setAttribute("opacity", ease(clamp(e * 2.4 - 1.7, 0, 1)));
      };
      return { update: update };
    });  /* ================= Scene 4: ECE shrinks on MC-test ================= */
  step("On multiple-choice QA every fix moves ECE down; stacking them cuts it by over 53% while accuracy barely moves.",
    "MC-test ECE: baseline 0.095 down to 0.044 with Combo - accuracy 0.769 -> 0.748",
    function (g) {
      var rows = [
        { n: "UnifiedQA", v: 0.095, tag: "baseline", col: C.blue },
        { n: "+ softmax", v: 0.065, tag: "fine-tune", col: C.blue },
        { n: "+ margin", v: 0.057, tag: "fine-tune", col: C.blue },
        { n: "+ Temp.", v: 0.049, tag: "post-hoc", col: C.teal },
        { n: "+ Combo", v: 0.044, tag: "stacked, -53%", col: C.teal }
      ];
      var x0 = 300, wmax = 430, vmax = 0.10;
      var bars = [], vals = [], tags = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 140 + i * 58;
        TX(g, 280, y + 21, rows[i].n, { fill: C.ink, "font-size": 16, "text-anchor": "end" });
        bars.push(S("rect", { x: x0, y: y, width: 0, height: 28, rx: 5,
          fill: rows[i].col, opacity: i === 4 ? 0.95 : 0.55 }, g));
        vals.push(TX(g, x0 + 10, y + 20, "", { fill: C.ink, "font-size": 15, "font-weight": 700, opacity: 0 }));
        tags.push(TX(g, 905, y + 20, rows[i].tag, { fill: rows[i].col, "font-size": 14, "text-anchor": "end", opacity: 0 }));
      }
      var note = TX(g, 60, 462, "extractive QA is harder: span-confidence entropy 0.40 vs 0.13 on multiple-choice",
        { fill: C.dim, "font-size": 14, opacity: 0 });
      var update = function (e) {
        for (var k = 0; k < rows.length; k++) {
          var ek = ease(clamp(e * 2.2 - k * 0.22, 0, 1));
          var w = wmax * rows[k].v / vmax * ek;
          bars[k].setAttribute("width", Math.max(1, w));
          vals[k].setAttribute("x", x0 + w + 8);
          vals[k].textContent = rows[k].v.toFixed(3);
          vals[k].setAttribute("opacity", ek > 0.6 ? 1 : 0);
          tags[k].setAttribute("opacity", ek > 0.8 ? 1 : 0);
        }
        note.setAttribute("opacity", ease(clamp(e * 2.2 - 1.5, 0, 1)));
      };
      return { update: update };
    });

  /* ================= Scene 5: what the analysis taught ================= */
  step("Four findings that travel beyond this paper: size, question length, task format, and domain all shape calibration.",
    "Bigger LMs are better calibrated here - the opposite of the image-classifier folklore",
    function (g) {
      var cards = [
        { x: 60, y: 110, t: "Bigger = more calibrated", col: C.teal,
          ls: ["3B baseline ECE 0.095", "11B baseline ECE 0.067", "11B + Combo: 0.032"] },
        { x: 500, y: 110, t: "Paraphrasing helps short Qs", col: C.blue,
          ls: ["better-calibrated: 187 chars", "unchanged: 320 chars", "5-10 paraphrases: the trade-off"] },
        { x: 60, y: 290, t: "Extractive resists fixes", col: C.orange,
          ls: ["span entropy 0.40 vs 0.13", "best ECE 0.114 -> 0.104", "decoded spans are wilder"] },
        { x: 500, y: 290, t: "Domain shift bites", col: C.red,
          ls: ["tau fitted: 1.35", "oracle tau: 1.13", "oracle diagram: near-perfect"] }
      ];
      var groups = [];
      for (var i = 0; i < cards.length; i++) {
        var c = cards[i];
        var p = panel(g, c.x, c.y, 400, 160, { title: c.t, tcolor: c.col });
        for (var j = 0; j < c.ls.length; j++) {
          TX(p, c.x + 20, c.y + 62 + j * 32, c.ls[j], { fill: C.sub, "font-size": 15 });
        }
        groups.push(p);
      }
      var update = function (e) {
        for (var k = 0; k < 4; k++) {
          var ek = ease(clamp(e * 2.6 - k * 0.45, 0, 1));
          groups[k].setAttribute("opacity", 0.15 + 0.85 * ek);
        }
      };
      return { update: update };
    });

  /* ================= Scene 6: headline ================= */
  step("The takeaway: measure ECE first, then fix confidence from every angle - the model's own numbers become usable.",
    "Calibration turns a confident model into a trustworthy one",
    function (g) {
      var tiles = [
        { big: "-53%", small: "ECE on MC-test", det: "0.095 -> 0.044", col: C.teal },
        { big: "1.00 -> 0.14", small: "wrong answer's prob.", det: "correct: 0.00 -> 0.83", col: C.red },
        { big: "0.40 vs 0.13", small: "entropy: ext. vs MC", det: "why extractive resists", col: C.orange },
        { big: "1.35 -> 1.13", small: "fitted vs oracle tau", det: "domain shift, visualized", col: C.blue }
      ];
      var groups = [];
      for (var i = 0; i < 4; i++) {
        var t = tiles[i];
        var x = 60 + i * 220;
        var p = panel(g, x, 120, 200, 170, { stroke: t.col });
        TX(p, x + 100, 175, t.big, { fill: t.col, "font-size": 22, "font-weight": 800, "text-anchor": "middle" });
        TX(p, x + 100, 215, t.small, { fill: C.ink, "font-size": 14, "text-anchor": "middle" });
        TX(p, x + 100, 245, t.det, { fill: C.dim, "font-size": 12, "text-anchor": "middle" });
        groups.push(p);
      }
      var banner = panel(g, 60, 330, 860, 120, { stroke: C.teal });
      TX(banner, 490, 380, "Combo = margin fine-tune + temperature + paraphrases + retrieved evidence",
        { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle" });
      TX(banner, 490, 415, "complementary fixes: each repairs a different failure mode of LM confidence",
        { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
      var update = function (e) {
        for (var k = 0; k < 4; k++) {
          var ek = ease(clamp(e * 2.4 - k * 0.35, 0, 1));
          groups[k].setAttribute("opacity", ek);
          groups[k].setAttribute("transform", "translate(0," + ((1 - ek) * 14) + ")");
        }
        banner.setAttribute("opacity", ease(clamp(e * 2.4 - 1.5, 0, 1)));
      };
      return { update: update };
    });function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
  TX(svg, 40, 52, "How Can We Know When Language Models Know? - TACL 2021", { "font-size": 26, "font-weight": 800, fill: C.ink });
  TX(svg, 40, 82, "Jiang, Araki, Ding, Neubig — CMU + Bosch — measuring and repairing the confidence of QA language models", { "font-size": 14, fill: C.sub });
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
