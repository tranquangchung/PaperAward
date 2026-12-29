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

function sr(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

// ---- Scene 1: the rating bar and a split pair ------------------------------
step("50 independent raters judge one pair on a -50..+50 bar - and split into two camps.",
  "Each pair gets 50 labels; a continuous bar keeps the shape of opinion, not a vote count.",
  function (g) {
    TX(g, 40, 54, "One pair, 50 humans", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(g, 40, 84, "Premise: \"A guy on the street watching someone.\"   Hyp.: \"The person is male.\"", { "font-size": 17, fill: C.sub });
    var bar = S("line", { x1: 80, y1: 280, x2: 880, y2: 280, stroke: C.line, "stroke-width": 3 }, g);
    var ticks = [];
    [-50, 0, 50].forEach(function (v, i) {
      var x = 80 + (v + 50) / 100 * 800;
      ticks.push(S("line", { x1: x, y1: 270, x2: x, y2: 290, stroke: C.dim, "stroke-width": 2 }, g));
      ticks.push(TX(g, x, 316, v === 0 ? "0" : (v > 0 ? "+50" : "-50"), { "font-size": 15, fill: C.sub, "text-anchor": "middle" }));
      var lab = v === 0 ? "neither way" : (v > 0 ? "implies h" : "implies NOT-h");
      ticks.push(TX(g, x, 340, lab, { "font-size": 13, fill: C.dim, "text-anchor": "middle" }));
    });
    function dot(v, col, i, parent) {
      var x = 80 + (v + 50) / 100 * 800 + (sr(i) - 0.5) * 14;
      var y = 280 + (sr(i + 57) - 0.5) * 64;
      return S("circle", { cx: x, cy: y, r: 5, fill: col, opacity: 0 }, parent);
    }
    var campA = [], campB = [], scat = [];
    for (var i = 0; i < 8; i++) campA.push(dot(-20, C.red, i + 3, g));
    for (var j = 0; j < 16; j++) campB.push(dot(30, C.teal, j + 21, g));
    for (var k = 0; k < 10; k++) scat.push(dot(12 + (sr(k + 90) - 0.5) * 12, C.dim, k + 45, g));
    var lA = TX(g, 360, 190, "camp: \"can't tell\"", { "font-size": 15, fill: C.red, "text-anchor": "middle", opacity: 0 });
    var lB = TX(g, 760, 190, "camp: \"yes, male\"", { "font-size": 15, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var note = TX(g, 480, 420, "Two real camps, not fuzz around one truth (Fig. 7, SNLI example)", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var els = [bar].concat(ticks);
    return {
      update: function (t) {
        els.forEach(function (e, i) { e.setAttribute("opacity", ramp(t, 0.03 + i * 0.02, 4)); });
        var d = ramp(t, 0.4, 1.7);
        campA.concat(scat, campB).forEach(function (e, i) { e.setAttribute("opacity", d * (0.55 + 0.45 * sr(i + 7))); });
        lA.setAttribute("opacity", ramp(t, 0.62, 2.7));
        lB.setAttribute("opacity", ramp(t, 0.7, 3.4));
        note.setAttribute("opacity", ramp(t, 0.82, 5.5));
      }
    };
  });

// ---- Scene 2: held-out test, Gaussian vs mixture ---------------------------
step("Held-out test: a Gaussian mixture predicts new human ratings better than one Gaussian.",
  "Train on ~29 labels, score 10 unseen ones; most points land above the diagonal.",
  function (g) {
    TX(g, 40, 54, "Is the split real? Score new raters", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(g, 40, 84, "Fit densities on 29 labels, test on 10 held out - averaged over 10 splits (Fig. 2)", { "font-size": 17, fill: C.sub });
    var ax = [
      S("line", { x1: 140, y1: 430, x2: 520, y2: 430, stroke: C.line, "stroke-width": 2 }, g),
      S("line", { x1: 140, y1: 430, x2: 140, y2: 120, stroke: C.line, "stroke-width": 2 }, g),
      S("line", { x1: 140, y1: 430, x2: 500, y2: 130, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "6 6" }, g),
      TX(g, 330, 462, "single-Gaussian held-out LL", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }),
      TX(g, 116, 275, "k-GMM held-out LL", { "font-size": 13, fill: C.dim, "text-anchor": "middle", transform: "rotate(-90 116 275)" })
    ];
    var pts = [];
    for (var i = 0; i < 40; i++) {
      var x = 158 + (i / 39) * 320;
      var yLine = 430 - (x - 140) * (300 / 360);
      var y = (i % 13 === 0) ? yLine + 22 + sr(i + 5) * 14 : yLine - (18 + sr(i + 1) * 46);
      y = clamp(y, 132, 418);
      pts.push(S("circle", { cx: x, cy: y, r: 4.5, fill: C.teal, opacity: 0 }, g));
    }
    var lg = [
      TX(g, 570, 180, "above the line: mixture wins", { "font-size": 16, fill: C.ink }),
      TX(g, 570, 210, "the split generalizes to humans", { "font-size": 14, fill: C.sub }),
      TX(g, 570, 234, "the model never saw", { "font-size": 14, fill: C.sub }),
      TX(g, 570, 286, "x-axis: single Gaussian", { "font-size": 14, fill: C.dim }),
      TX(g, 570, 310, "y-axis: k-component GMM", { "font-size": 14, fill: C.dim }),
      TX(g, 570, 362, "A few pairs stay unimodal -", { "font-size": 13, fill: C.dim }),
      TX(g, 570, 382, "points below the line", { "font-size": 13, fill: C.dim })
    ];
    return {
      update: function (t) {
        ax.forEach(function (e, i) { e.setAttribute("opacity", ramp(t, 0.03 + i * 0.03, 4)); });
        pts.forEach(function (e, i) { e.setAttribute("opacity", ramp(t, 0.25 + i * 0.008, 4) * 0.9); });
        lg.forEach(function (e, i) { e.setAttribute("opacity", ramp(t, 0.6 + i * 0.04, 4)); });
      }
    };
  });

// ---- Scene 3: 20% of pairs bimodal -----------------------------------------
step("About 20% of the 496 pairs have a second rating component with weight above 0.2.",
  "Disagreement is structure that generalizes - rarely more than two components.",
  function (g) {
    TX(g, 40, 54, "Two camps in one pair of five", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(g, 40, 84, "10 of 50 shown pairs get a second component with weight > 0.2 (about 20% of 496)", { "font-size": 17, fill: C.sub });
    var hi = [2, 7, 11, 16, 21, 25, 30, 34, 41, 47];
    var cells = [];
    for (var i = 0; i < 50; i++) {
      var col = i % 10, row = Math.floor(i / 10);
      var x = 60 + col * 84, y = 140 + row * 48;
      var isHi = hi.indexOf(i) >= 0;
      var r = S("rect", { x: x, y: y, width: 76, height: 40, rx: 6, fill: isHi ? "#231a10" : "#131a22", stroke: isHi ? C.orange : C.line, "stroke-width": isHi ? 2 : 1, opacity: 0 }, g);
      cells.push(r);
      if (isHi) {
        cells.push(S("circle", { cx: x + 24, cy: y + 20, r: 5, fill: C.orange, opacity: 0 }, g));
        cells.push(S("circle", { cx: x + 52, cy: y + 20, r: 5, fill: C.teal, opacity: 0 }, g));
      } else {
        cells.push(S("circle", { cx: x + 38, cy: y + 20, r: 5, fill: C.dim, opacity: 0 }, g));
      }
    }
    var lg = [
      TX(g, 60, 412, "orange: second component weight > 0.2 - the pair really has two camps", { "font-size": 15, fill: C.ink }),
      TX(g, 60, 440, "gray: one component fits best - genuine agreement", { "font-size": 14, fill: C.sub })
    ];
    return {
      update: function (t) {
        cells.forEach(function (e, i) { e.setAttribute("opacity", ramp(t, 0.02 + i * 0.007, 4)); });
        lg.forEach(function (e, i) { e.setAttribute("opacity", ramp(t, 0.72 + i * 0.05, 4)); });
      }
    };
  });

// ---- Scene 4: disagreement grows with context ------------------------------
step("Disagreement grows with context: rating variance 0.34 to 0.41 to 0.56.",
  "Same 300 word pairs rated alone, in a sentence, and in a paragraph (Fig. 5).",
  function (g) {
    TX(g, 40, 54, "More context, more disagreement", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(g, 40, 84, "Raters agree more on a bare word pair than on a word inside a full paragraph", { "font-size": 17, fill: C.sub });
    var levels = [
      { name: "word", y: 170, s: 120, v: "0.34 ± 0.02" },
      { name: "sentence", y: 270, s: 152, v: "0.41 ± 0.02" },
      { name: "paragraph", y: 370, s: 196, v: "0.56 ± 0.02" }
    ];
    var groups = [];
    levels.forEach(function (L, li) {
      var grp = [];
      grp.push(TX(g, 60, L.y + 6, L.name, { "font-size": 17, fill: C.sub }));
      grp.push(S("line", { x1: 260, y1: L.y, x2: 700, y2: L.y, stroke: C.line, "stroke-width": 1 }, g));
      var pts = [];
      for (var i = 0; i <= 44; i++) {
        var x = 480 - L.s * 1.5 + (i / 44) * L.s * 3;
        var u = (x - 480) / L.s;
        var y = L.y - 40 * Math.exp(-0.5 * u * u);
        pts.push(x.toFixed(1) + "," + y.toFixed(1));
      }
      grp.push(S("path", { d: "M" + pts.join(" L") + " Z", fill: C.violet, opacity: 0.18, stroke: C.violet, "stroke-width": 2 }, g));
      grp.push(S("line", { x1: 480, y1: L.y - 44, x2: 480, y2: L.y, stroke: C.violet, "stroke-width": 1.5, "stroke-dasharray": "3 4" }, g));
      grp.push(TX(g, 480, L.y + 32, "var " + L.v, { "font-size": 15, fill: C.ink, "text-anchor": "middle" }));
      groups.push(grp);
    });
    var ar = [
      mkArrow(g, 850, 184, 850, 360, C.orange),
      TX(g, 836, 278, "grows", { "font-size": 14, fill: C.orange, "text-anchor": "end" })
    ];
    var note = TX(g, 60, 448, "All three pairwise different at p<0.05; mixture gains over Gaussian: ΔLL 0.11, 0.21, 0.22", { "font-size": 15, fill: C.sub });
    return {
      update: function (t) {
        groups.forEach(function (grp, gi) {
          var a = ramp(t, 0.05 + gi * 0.2, 3.5);
          grp.forEach(function (e) { e.setAttribute("opacity", a); });
        });
        var a2 = ramp(t, 0.72, 3.6);
        ar.forEach(function (e) { e.setAttribute("opacity", a2); });
        note.setAttribute("opacity", ramp(t, 0.84, 6.2));
      }
    };
  });

// ---- Scene 5: headline - BERT softmax misses human uncertainty -------------
step("BERT's softmax ignores human disagreement: cross-entropy 0.37 vs 0.03 at chance.",
  "Fine-tuned BERT scores the 496-pair rating distributions it was never shown (Table 4).",
  function (g) {
    TX(g, 40, 54, "The headline: softmax vs the crowd", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(g, 40, 84, "Fine-tuned BERT vs 496 human rating distributions (Table 4)", { "font-size": 17, fill: C.sub });
    var div = S("line", { x1: 480, y1: 130, x2: 480, y2: 440, stroke: C.line, "stroke-width": 1 }, g);
    var t1 = TX(g, 250, 140, "cross-entropy vs human dist.", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
    var t2 = TX(g, 710, 140, "mean log prob of human labels", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
    var base1 = S("line", { x1: 110, y1: 390, x2: 400, y2: 390, stroke: C.line, "stroke-width": 2 }, g);
    var bCh = S("rect", { x: 150, y: 390, width: 60, height: 0, fill: C.teal }, g);
    var bOb = S("rect", { x: 260, y: 390, width: 60, height: 0, fill: C.orange }, g);
    var v1 = TX(g, 180, 362, "0.03", { "font-size": 15, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var v2 = TX(g, 290, 192, "0.37", { "font-size": 15, fill: C.orange, "text-anchor": "middle", opacity: 0 });
    var l1 = TX(g, 180, 414, "chance", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    var l2 = TX(g, 290, 414, "observed", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    var base2 = S("line", { x1: 560, y1: 170, x2: 880, y2: 170, stroke: C.line, "stroke-width": 2 }, g);
    var bCh2 = S("rect", { x: 600, y: 170, width: 60, height: 0, fill: C.teal }, g);
    var bOb2 = S("rect", { x: 720, y: 170, width: 60, height: 0, fill: C.orange }, g);
    var v3 = TX(g, 630, 212, "-1.6", { "font-size": 15, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var v4 = TX(g, 750, 400, "-21.5", { "font-size": 15, fill: C.orange, "text-anchor": "middle", opacity: 0 });
    var l3 = TX(g, 630, 234, "chance", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    var l4 = TX(g, 750, 424, "observed", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    var note = TX(g, 60, 462, "When humans agree the model hedges; when they split it is certain - CE 0.37 vs 0.03 (Fig. 7)", { "font-size": 14, fill: C.sub });
    var H1 = 15, H2 = 185, H3 = 15, H4 = 195;
    return {
      update: function (t) {
        var a0 = ramp(t, 0.03, 4);
        [div, t1, t2, base1, base2, l1, l2, l3, l4].forEach(function (e) { e.setAttribute("opacity", a0); });
        var a1 = ramp(t, 0.2, 2.2);
        bCh.setAttribute("height", H1 * a1);
        bOb.setAttribute("height", H2 * a1);
        bOb.setAttribute("y", 390 - H2 * a1);
        var a2 = ramp(t, 0.32, 3);
        bCh2.setAttribute("height", H3 * a2);
        bOb2.setAttribute("height", H4 * a2);
        v1.setAttribute("opacity", a1);
        v1.setAttribute("y", 390 - H1 * a1 - 8);
        v2.setAttribute("opacity", a1);
        v2.setAttribute("y", 390 - H2 * a1 - 8);
        v3.setAttribute("opacity", a2);
        v3.setAttribute("y", 170 + H3 * a2 + 22);
        v4.setAttribute("opacity", a2);
        v4.setAttribute("y", 170 + H4 * a2 + 22);
        note.setAttribute("opacity", ramp(t, 0.75, 4));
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
