(function () {
"use strict";
var NS = "http://www.w3.org/2000/svg";
function S(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
function TX(parent, x, y, str, attrs) { var a = attrs || {}; a.x = x; a.y = y; var e = S("text", a, parent); e.textContent = str; return e; }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
function ramp(t, a, sp) { return ease((t - a) * sp); }
var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", violet: "#c084fc" };
function mkArrow(g, x0, y0, x1, y1, col) {
  return S("line", { x1: x0, y1: y0, x2: x1, y2: y1, stroke: col || C.teal, "stroke-width": 2.5, "marker-end": "url(#" + (col === C.orange ? "tfArrowO" : "tfArrow") + ")" }, g);
}
var DUR = 2600, HOLD = 500;
var STEPS = [];
function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

step("Four algorithms, one corpus: the paper tunes every knob and re-ranks them.", "Levy, Goldberg & Dagan (TACL 2015) · 1.5B-token corpus · 500-d vectors · 6 similarity + 4 analogy tasks.", function (g) {
  TX(g, 40, 54, "Which algorithm? Wrong question", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Same corpus, same tasks: hyperparameters move scores more than the choice of method does.", { "font-size": "17px", fill: C.sub });
  var cg = S("g", { opacity: 0 }, g);
  S("rect", { x: 340, y: 130, width: 280, height: 66, rx: 10, fill: "#141b23", stroke: C.blue, "stroke-width": 1.6 }, cg);
  TX(cg, 480, 158, "one shared corpus", { "font-size": "17px", "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
  TX(cg, 480, 182, "1.5B tokens · 500-d vectors", { "font-size": "14px", fill: C.sub, "text-anchor": "middle" });
  var meth = [
    ["PPMI + SVD", 110, C.teal], ["SGNS", 330, C.orange], ["GloVe", 550, C.violet], ["w + wᶜ", 770, C.blue]
  ];
  var mgs = [], ars = [];
  meth.forEach(function (m, i) {
    var a = mkArrow(g, 400 + i * 55, 200, m[1] + 80, 268, i === 1 ? C.orange : C.teal);
    a.setAttribute("opacity", 0); ars.push(a);
    var mg = S("g", { opacity: 0 }, g);
    S("rect", { x: m[1], y: 272, width: 160, height: 52, rx: 9, fill: "#0f2b24", stroke: m[2], "stroke-width": 1.5 }, mg);
    TX(mg, m[1] + 80, 304, m[0], { "font-size": "17px", "font-weight": 700, fill: m[2], "text-anchor": "middle" });
    mgs.push(mg);
  });
  var n1 = TX(g, 80, 392, "The question: how much do window size, negatives, cds, subsampling and eig matter?", { "font-size": "16px", fill: C.sub, opacity: 0 });
  var n2 = TX(g, 80, 420, "Answer: a lot — up to 15.7 Spearman points, over 6 points on average.", { "font-size": "16px", "font-weight": 700, fill: C.orange, opacity: 0 });
  var n3 = TX(g, 80, 448, "So the paper reports tuned results, not defaults — defaults mislead.", { "font-size": "16px", fill: C.sub, opacity: 0 });
  return {
    update: function (t) {
      cg.setAttribute("opacity", ramp(t, 0.05, 3));
      mgs.forEach(function (mg, i) { mg.setAttribute("opacity", ramp(t, 0.18 + i * 0.08, 3)); });
      ars.forEach(function (a, i) { a.setAttribute("opacity", ramp(t, 0.14 + i * 0.08, 3)); });
      n1.setAttribute("opacity", ramp(t, 0.55, 3));
      n2.setAttribute("opacity", ramp(t, 0.68, 3.4));
      n3.setAttribute("opacity", ramp(t, 0.82, 4));
    }
  };
});

step("The count pipeline has two knobs the paper studies: cds tempers contexts, eig reweights the SVD.", "Count methods: co-occurrence counts → PPMI (cds α) → SVD (eig). Both knobs are tuned per task.", function (g) {
  TX(g, 40, 54, "Counts → PPMI → SVD, with two knobs", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "cds tempers the context marginal; eig decides how much singular-value size survives.", { "font-size": "17px", fill: C.sub });
  var boxes = [
    ["corpus", "text → pairs", 70, C.line],
    ["counts M", "co-occurrence", 290, C.blue],
    ["PPMI · cds", "max(PMI,0), α", 510, C.teal],
    ["SVD · eig", "U_d Σ_d^eig", 730, C.orange]
  ];
  var bgs = [], ars = [];
  boxes.forEach(function (b, i) {
    if (i > 0) { var a = mkArrow(g, boxes[i - 1][2] + 185, 210, b[2] - 8, 210); a.setAttribute("opacity", 0); ars.push(a); }
    var bg = S("g", { opacity: 0 }, g);
    S("rect", { x: b[2], y: 180, width: 180, height: 62, rx: 9, fill: "#141b23", stroke: b[3], "stroke-width": 1.5 }, bg);
    TX(bg, b[2] + 90, 206, b[0], { "font-size": "17px", "font-weight": 700, fill: b[3] === C.line ? C.ink : b[3], "text-anchor": "middle" });
    TX(bg, b[2] + 90, 228, b[1], { "font-size": "14px", fill: C.sub, "text-anchor": "middle" });
    bgs.push(bg);
  });
  var k1 = S("g", { opacity: 0 }, g);
  S("rect", { x: 80, y: 290, width: 380, height: 84, rx: 9, fill: "#0f2b24", stroke: C.teal, "stroke-width": 1.4 }, k1);
  TX(k1, 270, 318, "cds: temper contexts with α", { "font-size": "15px", "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(k1, 270, 342, "α = 0.75 beats α = 1 almost everywhere", { "font-size": "14px", fill: C.sub, "text-anchor": "middle" });
  TX(k1, 270, 362, "flattens rare-context blowups", { "font-size": "14px", fill: C.sub, "text-anchor": "middle" });
  var k2 = S("g", { opacity: 0 }, g);
  S("rect", { x: 500, y: 290, width: 380, height: 84, rx: 9, fill: "#2a1420", stroke: C.red, "stroke-width": 1.4 }, k2);
  TX(k2, 690, 318, "eig: keep Σ^eig or not", { "font-size": "15px", "font-weight": 700, fill: C.red, "text-anchor": "middle" });
  TX(k2, 690, 342, "eig = 0 or 0.5 ≫ eig = 1", { "font-size": "14px", fill: C.sub, "text-anchor": "middle" });
  TX(k2, 690, 362, "dropping size helps similarity", { "font-size": "14px", fill: C.sub, "text-anchor": "middle" });
  var n1 = TX(g, 80, 430, "SGNS hides its own knobs too: negatives k and window — and it factorizes shifted PMI implicitly.", { "font-size": "16px", fill: C.sub, opacity: 0 });
  return {
    update: function (t) {
      bgs.forEach(function (bg, i) { bg.setAttribute("opacity", ramp(t, 0.06 + i * 0.1, 3)); });
      ars.forEach(function (a, i) { a.setAttribute("opacity", ramp(t, 0.12 + i * 0.1, 3)); });
      k1.setAttribute("opacity", ramp(t, 0.5, 3));
      k2.setAttribute("opacity", ramp(t, 0.62, 3));
      n1.setAttribute("opacity", ramp(t, 0.8, 4));
    }
  };
});

step("SGNS is not a different world: its dot product equals PMI minus log k — an implicit factorization.", "w·c = PMI(w,c) − log k. Negatives k must beat 1; more negatives help up to a point.", function (g) {
  TX(g, 40, 54, "SGNS = implicit PMI factorization", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Train w and c so real pairs score high, sampled noise pairs score low.", { "font-size": "17px", fill: C.sub });
  var eq = S("g", { opacity: 0 }, g);
  S("rect", { x: 260, y: 122, width: 440, height: 60, rx: 10, fill: "#1a1426", stroke: C.violet, "stroke-width": 1.5 }, eq);
  TX(eq, 480, 160, "w · c  =  PMI(w,c) − log k", { "font-size": "22px", "font-weight": 700, fill: C.violet, "text-anchor": "middle" });
  var pos = S("g", { opacity: 0 }, g);
  S("rect", { x: 130, y: 230, width: 300, height: 74, rx: 9, fill: "#0f2b24", stroke: C.teal, "stroke-width": 1.4 }, pos);
  TX(pos, 280, 258, "positive pair (w, c)", { "font-size": "16px", "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(pos, 280, 282, "push w · c up", { "font-size": "14px", fill: C.sub, "text-anchor": "middle" });
  var neg = S("g", { opacity: 0 }, g);
  S("rect", { x: 530, y: 230, width: 300, height: 74, rx: 9, fill: "#2a1420", stroke: C.red, "stroke-width": 1.4 }, neg);
  TX(neg, 680, 258, "k sampled negatives", { "font-size": "16px", "font-weight": 700, fill: C.red, "text-anchor": "middle" });
  TX(neg, 680, 282, "push w · c′ down", { "font-size": "14px", fill: C.sub, "text-anchor": "middle" });
  var a1 = mkArrow(g, 380, 310, 430, 360); a1.setAttribute("opacity", 0);
  var a2 = mkArrow(g, 580, 310, 530, 360); a2.setAttribute("opacity", 0);
  var out = S("g", { opacity: 0 }, g);
  S("rect", { x: 330, y: 366, width: 300, height: 56, rx: 9, fill: "#141b23", stroke: C.orange, "stroke-width": 1.4 }, out);
  TX(out, 480, 400, "vectors ≈ shifted-PMI matrix", { "font-size": "15px", "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
  var n1 = TX(g, 80, 462, "So SVD on PPMI and SGNS estimate the same object once both are tuned — the paper shows it.", { "font-size": "16px", fill: C.sub, opacity: 0 });
  return {
    update: function (t) {
      eq.setAttribute("opacity", ramp(t, 0.06, 3));
      pos.setAttribute("opacity", ramp(t, 0.24, 3));
      neg.setAttribute("opacity", ramp(t, 0.36, 3));
      a1.setAttribute("opacity", ramp(t, 0.52, 3));
      a2.setAttribute("opacity", ramp(t, 0.52, 3));
      out.setAttribute("opacity", ramp(t, 0.6, 3));
      n1.setAttribute("opacity", ramp(t, 0.78, 4));
    }
  };
});
step("Tuning beats method choice: SGNS jumps up to 14.6 points on Google analogy just by fixing knobs.", "Table 2 (vanilla) vs Table 4 (tuned, win = 2): SGNS Spearman/accuracy before and after tuning.", function (g) {
  TX(g, 40, 54, "Vanilla → tuned: big gains everywhere", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "SGNS, same algorithm — only the hyperparameters change (Tables 2 and 4).", { "font-size": "17px", fill: C.sub });
  var tasks = [["WordSim-Sim", 0.724, 0.793], ["SimLex", 0.401, 0.438], ["Google Add", 0.530, 0.676]];
  var base = 430, sc = 340;
  var van = [], ora = [], val = [];
  tasks.forEach(function (tk, i) {
    var x = 150 + i * 260;
    var v = S("rect", { x: x, y: base, width: 70, height: 0, fill: C.dim, opacity: 0 }, g);
    var o = S("rect", { x: x + 80, y: base, width: 70, height: 0, fill: C.teal, opacity: 0 }, g);
    van.push(v); ora.push(o);
    TX(g, x + 35, base + 26, "vanilla", { "font-size": "14px", fill: C.sub, "text-anchor": "middle" });
    TX(g, x + 115, base + 26, "tuned", { "font-size": "14px", "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, x + 85, base - 8, tk[0], { "font-size": "16px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    var vl = TX(g, x + 35, base - tk[1] * sc - 8, tk[1].toFixed(3), { "font-size": "14px", fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var ol = TX(g, x + 115, base - tk[2] * sc - 8, tk[2].toFixed(3), { "font-size": "14px", "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    val.push(vl, ol);
  });
  var n1 = TX(g, 80, 470, "Up to 15.7 points beyond vanilla, over 6 points on average — across every method.", { "font-size": "16px", "font-weight": 700, fill: C.orange, opacity: 0 });
  return {
    update: function (t) {
      tasks.forEach(function (tk, i) {
        var p = ramp(t, 0.08 + i * 0.12, 2.6);
        van[i].setAttribute("opacity", p); ora[i].setAttribute("opacity", p);
        van[i].setAttribute("height", tk[1] * sc * p); van[i].setAttribute("y", base - tk[1] * sc * p);
        ora[i].setAttribute("height", tk[2] * sc * p); ora[i].setAttribute("y", base - tk[2] * sc * p);
        val[i * 2].setAttribute("opacity", ramp(t, 0.16 + i * 0.12, 3));
        val[i * 2 + 1].setAttribute("opacity", ramp(t, 0.2 + i * 0.12, 3));
        val[i * 2].setAttribute("y", base - tk[1] * sc * p - 8);
        val[i * 2 + 1].setAttribute("y", base - tk[2] * sc * p - 8);
      });
      n1.setAttribute("opacity", ramp(t, 0.66, 3.4));
    }
  };
});

step("The eig trap: keeping full singular values (eig = 1) collapses SVD similarity scores.", "Table 6: average SVD performance on word similarity vs eig, for windows 2, 5 and 10.", function (g) {
  TX(g, 40, 54, "eig = 1 is the trap", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Average SVD similarity score: eig = 1 loses 6 to 15 points vs eig = 0.", { "font-size": "17px", fill: C.sub });
  var groups = [["win = 2", 0.612, 0.611, 0.551], ["win = 5", 0.616, 0.612, 0.534], ["win = 10", 0.584, 0.567, 0.484]];
  var base = 420, sc = 430;
  var bars = [], vals = [];
  groups.forEach(function (gp, i) {
    var x0 = 170 + i * 240;
    for (var j = 0; j < 3; j++) {
      var col = j === 2 ? C.red : j === 1 ? C.blue : C.teal;
      var b = S("rect", { x: x0 + j * 62, y: base, width: 52, height: 0, fill: col, opacity: 0, rx: 4 }, g);
      bars.push(b);
      var vl = TX(g, x0 + j * 62 + 26, base - gp[j + 1] * sc - 8, gp[j + 1].toFixed(3), { "font-size": "14px", "font-weight": j === 2 ? 700 : 400, fill: j === 2 ? C.red : C.sub, "text-anchor": "middle", opacity: 0 });
      vals.push(vl);
    }
    TX(g, x0 + 88, base + 26, gp[0], { "font-size": "16px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  });
  var leg = S("g", { opacity: 0 }, g);
  [["eig = 0", C.teal], ["eig = 0.5", C.blue], ["eig = 1", C.red]].forEach(function (l, i) {
    S("rect", { x: 600 + i * 105, y: 102, width: 16, height: 16, rx: 3, fill: l[1] }, leg);
    TX(leg, 622 + i * 105, 115, l[0], { "font-size": "14px", fill: C.sub });
  });
  var n1 = TX(g, 80, 470, "Frequent words' spectral size dominates cosine similarity — shrink it and scores rise.", { "font-size": "16px", fill: C.sub, opacity: 0 });
  return {
    update: function (t) {
      groups.forEach(function (gp, i) {
        for (var j = 0; j < 3; j++) {
          var p = ramp(t, 0.08 + i * 0.1 + j * 0.03, 2.8);
          bars[i * 3 + j].setAttribute("opacity", p);
          bars[i * 3 + j].setAttribute("height", gp[j + 1] * sc * p);
          bars[i * 3 + j].setAttribute("y", base - gp[j + 1] * sc * p);
          vals[i * 3 + j].setAttribute("opacity", ramp(t, 0.14 + i * 0.1 + j * 0.03, 3));
          vals[i * 3 + j].setAttribute("y", base - gp[j + 1] * sc * p - 8);
        }
      });
      leg.setAttribute("opacity", ramp(t, 0.3, 3));
      n1.setAttribute("opacity", ramp(t, 0.7, 3.4));
    }
  };
});

step("Main result: on word similarity, tuned SGNS never outperforms tuned SVD by more than 1.7 points.", "Table 5 (win = 5): SVD vs SGNS on similarity tasks — the gaps are small; hyperparameters were the real story.", function (g) {
  TX(g, 40, 54, "No algorithmic winner", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Once both are tuned well, SVD and SGNS land within ~1.7 points of each other.", { "font-size": "17px", fill: C.sub });
  var tasks = [["WordSim-Sim", 0.764, 0.772], ["WordSim-Rel", 0.679, 0.690], ["MEN", 0.776, 0.772], ["SimLex", 0.416, 0.403]];
  var base = 400, sc = 280;
  var bars = [], labs = [];
  tasks.forEach(function (tk, i) {
    var x = 120 + i * 200;
    var b1 = S("rect", { x: x, y: base, width: 56, height: 0, fill: C.blue, opacity: 0, rx: 4 }, g);
    var b2 = S("rect", { x: x + 64, y: base, width: 56, height: 0, fill: C.orange, opacity: 0, rx: 4 }, g);
    bars.push(b1, b2);
    TX(g, x + 64, base + 26, tk[0], { "font-size": "15px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    var l1 = TX(g, x + 28, base - tk[1] * sc - 8, tk[1].toFixed(3), { "font-size": "13px", fill: C.blue, "text-anchor": "middle", opacity: 0 });
    var l2 = TX(g, x + 92, base - tk[2] * sc - 8, tk[2].toFixed(3), { "font-size": "13px", "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
    labs.push(l1, l2);
  });
  var leg = S("g", { opacity: 0 }, g);
  S("rect", { x: 620, y: 126, width: 16, height: 16, rx: 3, fill: C.blue }, leg);
  TX(leg, 642, 139, "SVD (win = 5)", { "font-size": "14px", fill: C.sub });
  S("rect", { x: 770, y: 126, width: 16, height: 16, rx: 3, fill: C.orange }, leg);
  TX(leg, 792, 139, "SGNS (win = 5)", { "font-size": "14px", fill: C.sub });
  var n1 = TX(g, 80, 452, "Rules that travel: cds = 0.75 · more than one negative · never eig = 1 · tune per task.", { "font-size": "16px", "font-weight": 700, fill: C.teal, opacity: 0 });
  var n2 = TX(g, 80, 476, "Selecting the right settings often matters more than choosing the algorithm.", { "font-size": "16px", fill: C.sub, opacity: 0 });
  return {
    update: function (t) {
      tasks.forEach(function (tk, i) {
        var p = ramp(t, 0.08 + i * 0.1, 2.8);
        bars[i * 2].setAttribute("opacity", p); bars[i * 2 + 1].setAttribute("opacity", p);
        bars[i * 2].setAttribute("height", tk[1] * sc * p); bars[i * 2].setAttribute("y", base - tk[1] * sc * p);
        bars[i * 2 + 1].setAttribute("height", tk[2] * sc * p); bars[i * 2 + 1].setAttribute("y", base - tk[2] * sc * p);
        labs[i * 2].setAttribute("opacity", ramp(t, 0.14 + i * 0.1, 3));
        labs[i * 2].setAttribute("y", base - tk[1] * sc * p - 8);
        labs[i * 2 + 1].setAttribute("opacity", ramp(t, 0.18 + i * 0.1, 3));
        labs[i * 2 + 1].setAttribute("y", base - tk[2] * sc * p - 8);
      });
      leg.setAttribute("opacity", ramp(t, 0.26, 3));
      n1.setAttribute("opacity", ramp(t, 0.6, 3.4));
      n2.setAttribute("opacity", ramp(t, 0.74, 4));
    }
  };
});
function mount(el) {
  if (el._pwaDestroy) el._pwaDestroy();
  el.innerHTML = "";
  var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, el);
  S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
  var defs = S("defs", {}, svg);
  [["tfArrow", C.teal], ["tfArrowO", C.orange]].forEach(function (m) {
    var mk = S("marker", { id: m[0], viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: m[1] }, mk);
  });
  S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
  var footerTx = TX(svg, 40, 522, "", { "font-size": "16px", fill: C.dim });
  var scenes = STEPS.map(function (s) { var g = S("g", { display: "none" }, svg); return { g: g, api: s.build(g) }; });
  var idx = 0, t = 0, playing = true, last = 0, raf = 0, holdT = 0;
  var m = /[?&]step=(\d+)/.exec(location.search);
  if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
  var ctl = document.createElement("div");
  ctl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;font:14px system-ui;color:#9aa8b6";
  function btn(txt, fn) { var b = document.createElement("button"); b.textContent = txt; b.style.cssText = "background:#1b2430;color:#eef3f8;border:1px solid #27313d;border-radius:6px;padding:4px 14px;cursor:pointer"; b.onclick = fn; ctl.appendChild(b); return b; }
  btn("Prev", function () { t = 0; holdT = 0; show(idx - 1); });
  var playBtn = btn("Play", function () { playing = !playing; playBtn.textContent = playing ? "Pause" : "Play"; });
  btn("Next", function () { t = 0; holdT = 0; show(idx + 1); });
  var capTx = document.createElement("span"); capTx.style.cssText = "margin-left:8px;flex:1";
  var indTx = document.createElement("span"); indTx.style.cssText = "color:#66737f";
  ctl.appendChild(capTx); ctl.appendChild(indTx);
  function show(i) {
    idx = clamp(i, 0, scenes.length - 1);
    scenes.forEach(function (sc, j) { sc.g.setAttribute("display", j === idx ? "inline" : "none"); });
    footerTx.textContent = STEPS[idx].footer;
    capTx.textContent = STEPS[idx].caption;
    indTx.textContent = "Scene " + (idx + 1) + " / " + scenes.length;
    scenes[idx].api.update(t);
  }
  function frame(ts) {
    raf = requestAnimationFrame(frame);
    var dt = last ? Math.min(ts - last, 100) : 16;
    last = ts;
    if (playing) {
      if (t < 1) t = Math.min(1, t + dt / DUR);
      else { holdT += dt; if (holdT > HOLD) { holdT = 0; t = 0; show(idx + 1 > scenes.length - 1 ? 0 : idx + 1); } }
      scenes[idx].api.update(t);
    }
  }
  show(idx);
  el.appendChild(ctl);
  raf = requestAnimationFrame(frame);
  el._pwaDestroy = function () { cancelAnimationFrame(raf); };
}
window.PaperAnim = { mount: mount };
})();