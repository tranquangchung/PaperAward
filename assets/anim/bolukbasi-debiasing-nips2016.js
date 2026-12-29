/* Man is to Computer Programmer as Woman is to Homemaker? Debiasing Word Embeddings
 * (NIPS 2016) — Tolga Bolukbasi, Kai-Wei Chang, James Zou, Venkatesh Saligrama, Adam Kalai.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/levy-goldberg-nips2014.js.
 * Usage: <script src="assets/anim/bolukbasi-debiasing-nips2016.js"></script>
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
  function lerp(a, b, t) { return a < b ? a + (b - a) * t : a - (b - a) * t; }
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
    /* explicit dy relative to running offset — Chrome ignores dy on empty tspans */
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
  /* deterministic pseudo-random in [0,1) */
  function pr(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  /* local phase helper: eased 0→1 as t sweeps a→b */
  function ph(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- scene 1: the stereotype in the map ---------- */
  step("Word2vec learned society's analogies: “he is to doctor as she is to X” returns nurse — a stereotype baked into the vectors.",
    "Step 1 · the problem", function (g) {
    var p1 = panel(g, 60, 110, 460, 340, { title: "The analogy puzzle" });
    eqLine(p1, 100, 180, [{ t: "he : doctor   ::   she : X" }], { "font-size": 22 });
    var c1 = S("g", {}, p1);
    S("rect", { x: 100, y: 215, width: 380, height: 88, rx: 8, fill: "#1a2430", stroke: C.red, "stroke-width": 1.5 }, c1);
    TX(c1, 120, 248, "Original w2vNEWS embedding", { "font-size": 14, fill: C.sub });
    TX(c1, 120, 284, "X = nurse", { "font-size": 22, "font-weight": 700, fill: C.red });
    TX(c1, 300, 284, "crowd: stereotypical", { "font-size": 14, fill: C.dim });
    var a0 = sarr(p1, 290, 310, 290, 342, C.teal, 2.5);
    var c2 = S("g", {}, p1);
    S("rect", { x: 100, y: 348, width: 380, height: 88, rx: 8, fill: "#1a2430", stroke: C.teal, "stroke-width": 1.5 }, c2);
    TX(c2, 120, 381, "Hard-debiased embedding", { "font-size": 14, fill: C.sub });
    TX(c2, 120, 417, "X = physician", { "font-size": 22, "font-weight": 700, fill: C.teal });
    var p2 = panel(g, 550, 110, 350, 340, { title: "Measured with the crowd" });
    var l1 = TX(p2, 575, 175, "Top 150 generated analogies rated by", { "font-size": 14 });
    TX(p2, 575, 197, "10 US crowd workers (majority ≥ 5).", { "font-size": 14 });
    var n1 = TX(p2, 600, 275, "19%", { "font-size": 44, "font-weight": 800, fill: C.red, opacity: 0 });
    TX(p2, 600, 305, "stereotypical before", { "font-size": 14, fill: C.dim });
    var n2 = TX(p2, 770, 275, "6%", { "font-size": 44, "font-weight": 800, fill: C.teal, opacity: 0 });
    TX(p2, 770, 305, "after hard debias", { "font-size": 14, fill: C.dim });
    var kept = S("g", { opacity: 0 }, p2);
    TX(kept, 575, 370, "Kept:  she : ovarian cancer", { "font-size": 15, fill: C.ink });
    TX(kept, 575, 394, "             ::  he : prostate cancer", { "font-size": 15, fill: C.ink });
    TX(kept, 575, 424, "Gender-appropriate analogies survive.", { "font-size": 13, fill: C.dim });
    return {
      update: function (t) {
      c1.setAttribute("opacity", ph(t, 0, 0.25));
      a0.grow(ph(t, 0.25, 0.4));
      c2.setAttribute("opacity", ph(t, 0.4, 0.6));
      n1.setAttribute("opacity", ph(t, 0.55, 0.7));
      n2.setAttribute("opacity", ph(t, 0.65, 0.8));
      kept.setAttribute("opacity", ph(t, 0.8, 0.95));
      }
    };
  });

  /* ---------- scene 2: step 1 — the gender subspace ---------- */
  step("Step 1: ten gender pairs (she–he, man–woman, father–mother, …) all lean the same way; their top principal direction is the gender subspace.",
    "Step 2 · find g", function (g) {
    var p1 = panel(g, 60, 110, 430, 340, { title: "Pairs point one way" });
    var cx = 275, cy = 300;
    var labels = [["man", "woman"], ["he", "she"], ["father", "mother"], ["king", "queen"], ["boy", "girl"], ["actor", "actress"], ["male", "female"], ["guy", "gal"], ["himself", "herself"], ["prince", "princess"]];
    var arrows = [];
    for (var i = 0; i < labels.length; i++) {
      var ang = (-18 + (pr(i) - 0.5) * 26) * Math.PI / 180;
      var len = 95 + pr(i + 40) * 45;
      var col = i % 2 === 0 ? C.blue : C.orange;
      arrows.push({ a: sarr(p1, cx, cy, cx + Math.cos(ang) * len, cy - Math.sin(ang) * len, col, 2), th: i / labels.length * 0.55 });
    }
    TX(p1, 90, 405, "man–woman · he–she · father–mother · king–queen · boy–girl", { "font-size": 12, fill: C.dim });
    TX(p1, 90, 425, "actor–actress · male–female · guy–gal · himself–herself ·", { "font-size": 12, fill: C.dim });
    TX(p1, 90, 445, "prince–princess   (arrow tips cluster: one shared lean)", { "font-size": 12, fill: C.dim });
    var gA = sarr(p1, cx - Math.cos(-18 * Math.PI / 180) * 150, cy + Math.sin(-18 * Math.PI / 180) * 150,
                       cx + Math.cos(-18 * Math.PI / 180) * 150, cy - Math.sin(-18 * Math.PI / 180) * 150, C.teal, 4);
    var gT = TX(p1, 195, 222, "g — gender direction", { "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 });
    var p2 = panel(g, 520, 110, 380, 340, { title: "Step 1 algorithm" });
    var e1 = S("g", {}, p2);
    eqLine(e1, 545, 180, [{ t: "C :=  Σ" }, { t: "i", m: "sub" }, { t: " Σ" }, { t: "w∈D", m: "sub" }, { t: "i", m: "sub" },
      { t: " (w − µ" }, { t: "i", m: "sub" }, { t: ")" }, { t: "T", m: "sup" }, { t: "(w − µ" }, { t: "i", m: "sub" },
      { t: ")/|D" }, { t: "i", m: "sub" }, { t: "|   (centered)" }], { "font-size": 15 });
    TX(p2, 545, 225, "B = top k rows of SVD(C),  k = 1.", { "font-size": 15, fill: C.ink });
    TX(p2, 545, 255, "Variance of the top direction:", { "font-size": 14 });
    var barG = S("rect", { x: 545, y: 275, width: 250, height: 22, rx: 4, fill: C.teal }, p2);
    var barR = S("rect", { x: 545, y: 315, width: 250, height: 22, rx: 4, fill: C.dim }, p2);
    var t1 = TX(p2, 545 + 125, 291, "pairs: ≈ 60%", { "font-size": 14, "text-anchor": "middle", fill: "#04231c", "font-weight": 700 });
    var t2 = TX(p2, 615, 331, "random 300-d: ≈ 13%", { "font-size": 14, fill: C.ink });
    TX(p2, 545, 385, "One axis really holds the gender", { "font-size": 13, fill: C.dim });
    TX(p2, 545, 407, "signal — not sampling noise.", { "font-size": 13, fill: C.dim });
    return {
      update: function (t) {
      for (var i = 0; i < arrows.length; i++) arrows[i].a.grow(ph(t, arrows[i].th, arrows[i].th + 0.2));
      gA.grow(ph(t, 0.55, 0.75));
      gT.setAttribute("opacity", ph(t, 0.7, 0.82));
      e1.setAttribute("opacity", ph(t, 0.15, 0.35));
      var w1 = 250 * ph(t, 0.6, 0.85), w2 = 250 * 0.217 * ph(t, 0.7, 0.9);
      barG.setAttribute("width", Math.max(2, w1));
      barR.setAttribute("width", Math.max(2, w2));
      }
    };
  });  /* ---------- scene 3: measuring bias — DirectBias and beta ---------- */
  step("Two metrics: DirectBias counts how much neutral words lean along g; β tells what fraction of any two words' similarity is gender.",
    "Step 3 · measure the bias", function (g) {
    var p1 = panel(g, 60, 110, 440, 340, { title: "Direct bias — lean along g" });
    var ox = 150, oy = 320;
    var ax = S("g", {}, p1);
    S("line", { x1: 95, y1: oy, x2: 470, y2: oy, stroke: C.teal, "stroke-width": 2 }, ax);
    TX(ax, 462, oy + 24, "g", { "font-size": 16, fill: C.teal, "font-weight": 700 });
    var words = [["professor", 55], ["computer", -50], ["doctor", 28], ["receptionist", 82], ["engineer", -82]];
    var vArrows = [];
    for (var i = 0; i < words.length; i++) {
      var ang = words[i][1] * Math.PI / 180, L = 92;
      var ex = ox + Math.cos(ang) * L, ey = oy - Math.sin(ang) * L;
      vArrows.push({ a: sarr(p1, ox, oy, ex, ey, i === 3 ? C.red : C.blue, 2.2), th: 0.05 + i * 0.09 });
      var pr1 = sarr(p1, ex, ey, ex, oy, C.dim, 1.2);
      pr1.g.setAttribute("stroke-dasharray", "4 4");
      vArrows[i].d = pr1;
      TX(p1, ex + (Math.cos(ang) >= 0 ? 8 : -8), ey - 6, words[i][0], { "font-size": 11, fill: C.dim, "text-anchor": Math.cos(ang) >= 0 ? "start" : "end" });
    }
    var e1 = S("g", {}, p1);
    eqLine(e1, 100, 175, [{ t: "DirectBias" }, { t: "c", m: "sub" }, { t: " = (1/|N|) Σ" }, { t: "w∈N", m: "sub" },
      { t: " |cos(w, g)|" }, { t: "c", m: "sup" }], { "font-size": 15 });
    var e2 = S("g", {}, p1);
    eqLine(e2, 100, 437, [{ t: "N = 327 occupations:   DirectBias" }, { t: "1", m: "sub" }, { t: " = 0.08" }], { "font-size": 15, fill: C.orange });
    var p2 = panel(g, 530, 110, 370, 340, { title: "Indirect bias — β(w, v)" });
    var eb = S("g", {}, p2);
    eqLine(eb, 555, 180, [{ t: "β = ( w·v − (w" }, { t: "⊥", m: "sub" }, { t: "·v" }, { t: "⊥", m: "sub" },
      { t: ")/∥w" }, { t: "⊥", m: "sub" }, { t: "∥∥v" }, { t: "⊥", m: "sub" }, { t: "∥ ) / (w·v)" }], { "font-size": 14 });
    TX(p2, 555, 215, "share of a word pair's similarity", { "font-size": 13 });
    TX(p2, 555, 235, "explained by the gender subspace", { "font-size": 13 });
    var betas = [["receptionist–softball", 67, C.red], ["maestro–football", 42, C.orange], ["homemaker–softball", 38, C.orange], ["waitress–softball", 35, C.blue], ["businessman–football", 31, C.blue]];
    var bars = [];
    for (var j = 0; j < betas.length; j++) {
      TX(p2, 555, 272 + j * 30, betas[j][0], { "font-size": 12, fill: C.sub });
      var r = S("rect", { x: 555, y: 278 + j * 30, width: 2, height: 14, rx: 3, fill: betas[j][2] }, p2);
      var vt = TX(p2, 850, 291 + j * 30, "", { "font-size": 13, fill: C.ink, "text-anchor": "end", "font-weight": 700 });
      bars.push({ r: r, v: vt, val: betas[j][1], th: 0.15 + j * 0.14 });
    }
    return {
      update: function (t) {
      for (var i = 0; i < vArrows.length; i++) {
        vArrows[i].a.grow(ph(t, vArrows[i].th, vArrows[i].th + 0.18));
        vArrows[i].d.g.setAttribute("opacity", ph(t, vArrows[i].th + 0.15, vArrows[i].th + 0.3));
      }
      e1.setAttribute("opacity", ph(t, 0.5, 0.65));
      e2.setAttribute("opacity", ph(t, 0.6, 0.75));
      eb.setAttribute("opacity", ph(t, 0.05, 0.2));
      for (var j = 0; j < bars.length; j++) {
        var e = ph(t, bars[j].th, bars[j].th + 0.2);
        bars[j].r.setAttribute("width", Math.max(2, 230 * bars[j].val / 70 * e));
        bars[j].v.textContent = e > 0.9 ? bars[j].val + "%" : "";
      }
      }
    };
  });

  /* ---------- scene 4: step 2a — neutralize + equalize ---------- */
  step("Hard debiasing edits only the neutral side: Neutralize slides each neutral word off the g axis, Equalize makes every pair set equidistant.",
    "Step 4 · hard debias", function (g) {
    var p1 = panel(g, 60, 110, 440, 340, { title: "Neutralize (gender-neutral words)" });
    var ox = 190, oy = 330;
    S("line", { x1: 95, y1: oy, x2: 470, y2: oy, stroke: C.teal, "stroke-width": 2 }, p1);
    TX(p1, 462, oy + 24, "g", { "font-size": 15, fill: C.teal });
    var wA = sarr(p1, ox, oy, ox + 62, oy - 118, C.red, 3);
    var wB = sarr(p1, ox, oy, ox + 62, oy, C.orange, 2.5);
    var wT = sarr(p1, ox, oy, ox, oy - 135, C.teal, 3);
    var lbW = TX(p1, ox + 74, oy - 122, "w (before)", { "font-size": 13, fill: C.red });
    var lbB = TX(p1, ox + 20, oy + 22, "w_B — the g part", { "font-size": 13, fill: C.orange });
    var lbT = TX(p1, ox + 14, oy - 128, "after: unit-length,", { "font-size": 13, fill: C.teal });
    TX(p1, ox + 14, oy - 108, "no g component", { "font-size": 13, fill: C.teal });
    var e1 = S("g", {}, p1);
    eqLine(e1, 100, 180, [{ t: "w  ←  (w − w" }, { t: "B", m: "sub" }, { t: ") / ∥w − w" }, { t: "B", m: "sub" }, { t: "∥" }], { "font-size": 17 });
    var e2 = S("g", {}, p1);
    TX(e2, 100, 415, "Gender-specific words keep their g component.", { "font-size": 13, fill: C.dim });
    var p2 = panel(g, 530, 110, 370, 340, { title: "Equalize (equality sets)" });
    var nu = S("g", {}, p2);
    TX(nu, 555, 170, "E = { grandmother, grandfather }", { "font-size": 15, fill: C.ink });
    TX(nu, 555, 200, "ν = mean of E, outside B", { "font-size": 14 });
    var eA = sarr(p2, 700, 265, 640, 250, C.blue, 2);
    var eB2 = sarr(p2, 700, 265, 760, 250, C.blue, 2);
    TX(p2, 620, 240, "grandmother", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    TX(p2, 780, 240, "grandfather", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    var nu0 = S("g", {}, p2);
    S("circle", { cx: 700, cy: 265, r: 4, fill: C.teal }, nu0);
    TX(nu0, 700, 290, "ν", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
    var obs = S("g", {}, p2);
    S("rect", { x: 555, y: 315, width: 320, height: 96, rx: 8, fill: "#1a2430", stroke: C.teal, "stroke-width": 1.5 }, obs);
    TX(obs, 575, 345, "Observation 1", { "font-size": 15, "font-weight": 700, fill: C.teal });
    TX(obs, 575, 372, "Any neutral w:  w·e₁ = w·e₂", { "font-size": 14, fill: C.ink });
    TX(obs, 575, 396, "and PairBias = 0 — set fully flattened.", { "font-size": 14, fill: C.ink });
    return {
      update: function (t) {
      wA.grow(ph(t, 0.05, 0.2));
      wB.grow(ph(t, 0.2, 0.35));
      lbB.setAttribute("opacity", ph(t, 0.3, 0.42));
      var e = ph(t, 0.4, 0.6);
      wA.g.setAttribute("opacity", 1 - e);
      lbW.setAttribute("opacity", 1 - e);
      wB.g.setAttribute("opacity", 1 - e * 0.85);
      wT.grow(ph(t, 0.45, 0.65));
      e1.setAttribute("opacity", ph(t, 0.55, 0.7));
      e2.setAttribute("opacity", ph(t, 0.7, 0.82));
      nu.setAttribute("opacity", ph(t, 0.05, 0.2));
      eA.grow(ph(t, 0.25, 0.4));
      eB2.grow(ph(t, 0.25, 0.4));
      nu0.setAttribute("opacity", ph(t, 0.4, 0.55));
      obs.setAttribute("opacity", ph(t, 0.6, 0.78));
      }
    };
  });  /* ---------- scene 5: step 2b — soft debias ---------- */
  step("Soft-Debias instead searches for one linear map T that keeps inner products intact while shrinking gender projections — a single SDP with a λ dial.",
    "Step 5 · soft debias", function (g) {
    var p1 = panel(g, 60, 110, 470, 340, { title: "Step 2b: one optimization" });
    var e1 = S("g", {}, p1);
    eqLine(e1, 95, 190, [{ t: "min" }, { t: "T", m: "sub" }, { t: "  ∥(TW)" }, { t: "T", m: "sup" }, { t: "(TW) − W" }, { t: "T", m: "sup" },
      { t: "W∥" }, { t: "2", m: "sup" }, { t: "," }, { t: "F", m: "sub" }], { "font-size": 17 });
    eqLine(e1, 95, 225, [{ t: "      + λ ∥(TN)" }, { t: "T", m: "sup" }, { t: "(TB)∥" }, { t: "2", m: "sup" }, { t: "," }, { t: "F", m: "sub" }], { "font-size": 17 });
    var l1 = S("g", {}, p1);
    TX(l1, 95, 275, "preserve every inner product", { "font-size": 14, fill: C.teal });
    var l2 = S("g", {}, p1);
    TX(l2, 95, 300, "shrink neutral words' g projection", { "font-size": 14, fill: C.red });
    var e2 = S("g", {}, p1);
    TX(e2, 95, 350, "Semi-definite program, solved efficiently.", { "font-size": 14 });
    var e3 = S("g", {}, p1);
    eqLine(e3, 95, 385, [{ t: "output:   Ŵ = Tw / ∥Tw∥" }], { "font-size": 16 });
    var p2 = panel(g, 560, 110, 340, 340, { title: "One knob: λ" });
    var y0 = 250;
    S("line", { x1: 600, y1: y0, x2: 860, y2: y0, stroke: C.line, "stroke-width": 6, "stroke-linecap": "round" }, p2);
    var fillL = S("rect", { x: 600, y: y0 - 3, width: 2, height: 6, rx: 3, fill: C.blue }, p2);
    var knob = S("circle", { cx: 600, cy: y0, r: 11, fill: C.ink, stroke: C.bg, "stroke-width": 3 }, p2);
    TX(p2, 600, y0 + 40, "λ small", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
    TX(p2, 580, y0 + 62, "keep the embedding", { "font-size": 12, fill: C.dim, "text-anchor": "start" });
    TX(p2, 860, y0 + 40, "λ large", { "font-size": 14, fill: C.red, "text-anchor": "middle" });
    TX(p2, 892, y0 + 62, "≈ Neutralize step", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
    var used = TX(p2, 730, y0 - 45, "used: λ = 0.2", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(p2, 730, 360, "Less aggressive than hard debiasing,", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    TX(p2, 730, 382, "so it removed less bias (Sec. 8).", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    return {
      update: function (t) {
      e1.setAttribute("opacity", ph(t, 0, 0.15));
      l1.setAttribute("opacity", ph(t, 0.15, 0.3));
      l2.setAttribute("opacity", ph(t, 0.25, 0.4));
      e2.setAttribute("opacity", ph(t, 0.4, 0.52));
      e3.setAttribute("opacity", ph(t, 0.5, 0.62));
      var e = ph(t, 0.55, 0.9);
      var x = lerp(600, 660, e);
      knob.setAttribute("cx", x);
      fillL.setAttribute("width", Math.max(2, x - 600));
      used.setAttribute("opacity", ph(t, 0.85, 0.97));
      }
    };
  });

  /* ---------- scene 6: headline result ---------- */
  step("Headline: crowd-rated stereotypical analogies drop from 19% to 6% of the top 150, while benchmarks RG / WS / MSR-analogy stay flat.",
    "Step 6 · the result", function (g) {
    var p1 = panel(g, 60, 110, 440, 340, { title: "Top-150 analogies: stereotypical share" });
    var base = 400, maxH = 210;
    var b1 = S("rect", { x: 140, y: base, width: 110, height: 2, rx: 4, fill: C.red }, p1);
    var b2 = S("rect", { x: 330, y: base, width: 110, height: 2, rx: 4, fill: C.teal }, p1);
    TX(p1, 195, 428, "before", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    TX(p1, 385, 428, "hard-debiased", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    var v1 = TX(p1, 195, base - maxH - 14, "19%", { "font-size": 26, "font-weight": 800, fill: C.red, "text-anchor": "middle", opacity: 0 });
    var v2 = TX(p1, 385, base - maxH / 19 * 6 - 14, "6%", { "font-size": 26, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var note = TX(p1, 280, 462, "appropriate analogies stay similar (Fig. 8, right)", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var p2 = panel(g, 530, 110, 370, 340, { title: "Table 1 — quality preserved (hard)" });
    var rows = [["RG", "62.3", "62.4"], ["WS", "54.5", "54.1"], ["MSR-analogy", "57.0", "57.0"]];
    TX(p2, 570, 190, "", { "font-size": 13 });
    for (var i = 0; i < rows.length; i++) {
      var yy = 200 + i * 52;
      var r = S("g", {}, p2);
      TX(r, 570, yy, rows[i][0], { "font-size": 16, fill: C.ink });
      TX(r, 730, yy, rows[i][1], { "font-size": 16, fill: C.dim, "text-anchor": "middle" });
      TX(r, 760, yy, "→", { "font-size": 16, fill: C.dim, "text-anchor": "middle" });
      TX(r, 830, yy, rows[i][2], { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
    }
    var foot = TX(p2, 570, 380, "before → after hard debiasing", { "font-size": 12, fill: C.dim });
    foot.setAttribute("opacity", 0);
    return {
      update: function (t) {
      var e1 = ph(t, 0.05, 0.35), e2 = ph(t, 0.3, 0.6);
      b1.setAttribute("height", Math.max(2, maxH * e1));
      b1.setAttribute("y", base - maxH * e1);
      b2.setAttribute("height", Math.max(2, maxH * 6 / 19 * e2));
      b2.setAttribute("y", base - maxH * 6 / 19 * e2);
      v1.setAttribute("opacity", ph(t, 0.35, 0.5));
      v2.setAttribute("opacity", ph(t, 0.6, 0.75));
      note.setAttribute("opacity", ph(t, 0.75, 0.9));
      foot.setAttribute("opacity", ph(t, 0.2, 0.4));
      }
    };
  });

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Debiasing Word Embeddings", { "font-size": 24, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Bolukbasi et al. (NIPS 2016): the gender subspace, DirectBias and β, and Neutralize + Equalize vs Soft-Debias", { "font-size": 16, fill: C.sub });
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
      b.textContent = label;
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
    var idx = 0, t = 0, playing = true, last = null, raf = null;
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